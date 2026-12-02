import { prisma } from '@/lib/prisma';
import { decryptToken, encryptToken } from '@/lib/encryption';
import { decryptStreamKey } from '@/lib/youtube';

const YOUTUBE_API = 'https://www.googleapis.com/youtube/v3';

function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not configured`);
  return value;
}

export async function getYouTubeAccessToken(userId: string, websiteId: string) {
  const integration = await prisma.oAuthIntegration.findFirst({
    where: { userId, websiteId, provider: 'YOUTUBE', isConnected: true },
  });
  if (!integration) throw new Error('YouTube is not connected for this website');

  if (integration.tokenExpiresAt && integration.tokenExpiresAt.getTime() > Date.now()) {
    try {
      return {
        accessToken: decryptStreamKey(integration.encryptedAccessToken),
        integration,
      };
    } catch {
      // Refresh below.
    }
  }

  if (!integration.encryptedRefreshToken) {
    throw new Error('YouTube authorization expired. Reconnect your YouTube account');
  }

  const refreshToken = decryptStreamKey(integration.encryptedRefreshToken);
  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: required('GOOGLE_CLIENT_ID'),
      client_secret: required('GOOGLE_CLIENT_SECRET'),
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  });
  const tokenData = await tokenRes.json();
  if (!tokenRes.ok || !tokenData.access_token) {
    throw new Error(tokenData.error_description || 'Unable to refresh YouTube authorization');
  }

  await prisma.oAuthIntegration.update({
    where: { id: integration.id },
    data: {
      encryptedAccessToken: encryptToken(tokenData.access_token, 'GOOGLE_TOKEN_ENCRYPTION_KEY'),
      tokenExpiresAt: tokenData.expires_in ? new Date(Date.now() + tokenData.expires_in * 1000) : null,
    },
  });

  return { accessToken: tokenData.access_token as string, integration };
}

async function youtubeFetch(accessToken: string, path: string, init?: RequestInit) {
  const res = await fetch(`${YOUTUBE_API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error?.message || 'YouTube API request failed');
  return data;
}

export async function createCustomerYouTubeBroadcast(input: {
  userId: string;
  websiteId: string;
  title: string;
  description: string;
  privacyStatus: 'public' | 'unlisted' | 'private';
  scheduledStartTime: Date;
}) {
  const { accessToken, integration } = await getYouTubeAccessToken(input.userId, input.websiteId);

  const metadataChannelId =
    integration.metadata && typeof integration.metadata === 'object'
      ? (integration.metadata as any).channelId
      : undefined;
  const channelQuery = metadataChannelId
    ? `/channels?part=snippet,status&id=${encodeURIComponent(String(metadataChannelId))}`
    : '/channels?part=snippet,status&mine=true';
  const channelRes = await youtubeFetch(accessToken, channelQuery);
  if (!channelRes.items?.length) {
    throw new Error('The connected YouTube channel could not be verified');
  }

  const liveBroadcast = await youtubeFetch(accessToken, '/liveBroadcasts?part=snippet,status,contentDetails', {
    method: 'POST',
    body: JSON.stringify({
      snippet: {
        title: input.title,
        description: input.description,
        scheduledStartTime: input.scheduledStartTime.toISOString(),
      },
      status: {
        privacyStatus: input.privacyStatus,
        selfDeclaredMadeForKids: false,
        recordFromStart: true,
      },
      contentDetails: {
        enableDvr: true,
        enableEmbed: true,
        recordFromStart: true,
      },
    }),
  });

  const liveStream = await youtubeFetch(accessToken, '/liveStreams?part=snippet,cdn,status', {
    method: 'POST',
    body: JSON.stringify({
      snippet: { title: `${input.title} - Birthday Stream` },
      cdn: { frameRate: '30fps', resolution: '1080p', ingestionType: 'rtmp' },
    }),
  });

  await youtubeFetch(accessToken, `/liveBroadcasts/bind?id=${encodeURIComponent(liveBroadcast.id)}&streamId=${encodeURIComponent(liveStream.id)}&part=id,status`, { method: 'POST' });

  const ingestUrl = liveStream.cdn?.ingestionInfo?.ingestionAddress || 'rtmp://a.rtmp.youtube.com/live2';
  const streamKey = String(liveStream.cdn?.ingestionInfo?.streamName || '');

  return {
    broadcastId: liveBroadcast.id as string,
    streamId: liveStream.id as string,
    videoId: liveBroadcast.id as string,
    ingestUrl,
    streamKey,
  };
}

export async function endCustomerYouTubeBroadcast(userId: string, websiteId: string, broadcastId: string) {
  const { accessToken } = await getYouTubeAccessToken(userId, websiteId);
  try {
    return await youtubeFetch(accessToken, `/liveBroadcasts/transition?broadcastStatus=complete&id=${encodeURIComponent(broadcastId)}&part=id,status`, { method: 'POST' });
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.toLowerCase().includes('invalid transition')) {
      // Broadcast was never started (still created/ready) or already completed
      await youtubeFetch(accessToken, `/liveBroadcasts?id=${encodeURIComponent(broadcastId)}`, { method: 'DELETE' }).catch(() => null);
      return { id: broadcastId, status: { lifeCycleStatus: 'complete' } };
    }
    throw err;
  }
}

export async function getCustomerYouTubeBroadcast(userId: string, websiteId: string, broadcastId: string) {
  const { accessToken } = await getYouTubeAccessToken(userId, websiteId);
  const data = await youtubeFetch(accessToken, `/liveBroadcasts?part=id,snippet,status,contentDetails&id=${encodeURIComponent(broadcastId)}`);
  const item = data.items?.[0];
  return {
    lifeCycleStatus: item?.status?.lifeCycleStatus,
    healthStatus: item?.status?.healthStatus?.status,
    videoId: item?.id,
  };
}
