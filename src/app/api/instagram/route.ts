import { NextRequest, NextResponse } from 'next/server';

interface InstagramMedia {
  id: string;
  media_url?: string;
  media_type?: string;
  permalink?: string;
  caption?: string;
  timestamp?: string;
  thumbnail_url?: string;
}

const accountIndexes = [1, 2, 3, 4, 5];

function normalizeHashtag(value: string | null): string {
  const raw = (value || 'birthday').trim().replace(/^#+/, '');
  const cleaned = Array.from(raw)
    .filter((character) => /[A-Za-z0-9_]/.test(character))
    .join('')
    .slice(0, 100);
  return cleaned || 'birthday';
}

async function fetchJson(url: string) {
  const response = await fetch(url, { cache: 'no-store' });
  const json = await response.json() as { data?: InstagramMedia[]; error?: { code?: number; message?: string } } & Record<string, unknown>;
  if (!response.ok) throw new Error((json.error as { message?: string })?.message || `Instagram request failed (${response.status})`);
  return json;
}

export async function GET(req: NextRequest) {
  const hashtag = normalizeHashtag(req.nextUrl.searchParams.get('hashtag'));
  const limit = Math.min(100, Math.max(1, Number(req.nextUrl.searchParams.get('limit') || 100)));
  const view = req.nextUrl.searchParams.get('view') === 'recent' ? 'recent' : 'top';

  const collectedAcrossAccounts: InstagramMedia[] = [];
  let matchedAccount: number | null = null;

  for (const index of accountIndexes) {
    const version = process.env[`META_API_${index}_VERSION`] || 'v27.0';
    const baseUrl = (process.env[`META_API_${index}_BASE_URL`] || 'https://graph.facebook.com').replace(/\/$/, '');
    const userId = index === 1
      ? process.env.META_API_1_IG_USER_ID || process.env.INSTAGRAM_USER_ID
      : process.env[`META_API_${index}_IG_USER_ID`];
    const accessToken = index === 1
      ? process.env.META_API_1_ACCESS_TOKEN || process.env.INSTAGRAM_ACCESS_TOKEN
      : process.env[`META_API_${index}_ACCESS_TOKEN`];

    if (!userId || !accessToken) continue;

    try {
      const hashtagSearchUrl = new URL(`${baseUrl}/${version}/ig_hashtag_search`);
      hashtagSearchUrl.searchParams.set('user_id', userId);
      hashtagSearchUrl.searchParams.set('q', hashtag);
      hashtagSearchUrl.searchParams.set('access_token', accessToken);

      const hashtagResult = await fetchJson(hashtagSearchUrl.toString());
      const hashtagId = (hashtagResult.data as unknown as Array<{ id: string }> | undefined)?.[0]?.id;
      if (!hashtagId) {
        const accountMediaUrl = new URL(`${baseUrl}/${version}/${userId}/media`);
        accountMediaUrl.searchParams.set('fields', 'id,media_type,media_url,permalink,caption,timestamp');
        accountMediaUrl.searchParams.set('limit', String(Math.max(limit, 100)));
        accountMediaUrl.searchParams.set('access_token', accessToken);

        try {
          const accountMedia = await fetchJson(accountMediaUrl.toString());
          const normalizedTag = `#${hashtag.toLowerCase()}`;
          collectedAcrossAccounts.push(...
            ((accountMedia.data || []) as InstagramMedia[])
              .filter((post) => {
                const caption = String(post.caption || '').toLowerCase();
                return caption.includes(normalizedTag);
              })
          );
        } catch (error) {
          console.error(`Instagram direct media unavailable on account ${index}:`, error instanceof Error ? error.message : error);
        }
      } else {
        const mediaTypes = [view === 'recent' ? 'recent_media' : 'top_media'];

        for (const mediaType of mediaTypes) {
          const mediaUrl = new URL(`${baseUrl}/${version}/${hashtagId}/${mediaType}`);
          mediaUrl.searchParams.set('user_id', userId);
          mediaUrl.searchParams.set('fields', 'id,media_type,media_url,permalink,caption,timestamp');
          mediaUrl.searchParams.set('limit', String(Math.max(limit, 50)));
          mediaUrl.searchParams.set('access_token', accessToken);

          try {
            const mediaResult = await fetchJson(mediaUrl.toString());
            collectedAcrossAccounts.push(...((mediaResult.data || []) as InstagramMedia[]));
          } catch (error) {
            console.error(`Instagram ${mediaType} unavailable on account ${index}:`, error instanceof Error ? error.message : error);
          }
        }
      }

      matchedAccount = index;
    } catch (error) {
      console.error(`Instagram account ${index} unavailable:`, error instanceof Error ? error.message : error);
    }
  }

  const uniquePosts = Array.from(
    new Map(collectedAcrossAccounts.map((post) => [post.id, post])).values()
  );

  const cutoff = Date.now() - 24 * 60 * 60 * 1000;
  const filteredPosts = view === 'recent'
    ? uniquePosts
        .filter((post) => post.timestamp && new Date(post.timestamp).getTime() >= cutoff)
        .sort((a, b) => {
          const aTime = a.timestamp ? new Date(a.timestamp).getTime() : 0;
          const bTime = b.timestamp ? new Date(b.timestamp).getTime() : 0;
          return bTime - aTime;
        })
    : uniquePosts;

  if (filteredPosts.length > 0) {
    return NextResponse.json({
      ok: true,
      hashtag: `#${hashtag}`,
      account: matchedAccount,
      posts: filteredPosts.slice(0, limit),
    });
  }

  return NextResponse.json({
    ok: false,
    hashtag: `#${hashtag}`,
    account: null,
    posts: [],
    message: 'Instagram posts could not be loaded. Please try again later.',
  }, { status: 502 });
}
