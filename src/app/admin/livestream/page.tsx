'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, Card, CardContent, Chip, CircularProgress, FormControlLabel, Stack, Switch, TextField, Typography } from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import VideocamIcon from '@mui/icons-material/Videocam';
import StopCircleIcon from '@mui/icons-material/StopCircle';
import LinkIcon from '@mui/icons-material/Link';
import { WebsiteModuleShell, WebsiteItem } from '@/components/admin/WebsiteModuleShell';

function toLocalDateTimeInput(value: string | Date): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function LivestreamForm({
  website,
  saveDraftPatch,
  saving,
  savedMsg,
}: {
  website: WebsiteItem;
  saveDraftPatch: (patch: Record<string, unknown>) => Promise<void>;
  saving: boolean;
  savedMsg: string;
}) {
  const c = website.draftContent || {};
  const hasEditedScheduleRef = useRef(false);
  const hasEditedUrlRef = useRef(false);
  const [streamTitle, setStreamTitle] = useState(String(c.streamTitle || 'Birthday Live Celebration'));
  const [enabled, setEnabled] = useState(Boolean(c.enableLiveStream ?? c.isLiveStreamEnabled));
  const [showReplay, setShowReplay] = useState(true);
  const [status, setStatus] = useState('DISABLED');
  const [scheduledAt, setScheduledAt] = useState(String(c.eventDate && c.eventTime ? `${c.eventDate}T${c.eventTime}` : ''));
  const [videoId, setVideoId] = useState<string | null>(null);
  const [viewerCount, setViewerCount] = useState(0);
  const [error, setError] = useState('');
  const [working, setWorking] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState('');

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      const res = await fetch(`/api/livestream/status?websiteId=${encodeURIComponent(website.id)}`, { cache: 'no-store' });
      const data = await res.json();
      if (!active) return;
      if (res.ok && data.livestream) {
        const item = data.livestream;
        setEnabled(Boolean(item.enabled));
        setStatus(String(item.status || 'DISABLED'));
        setVideoId(item.youtubeVideoId || null);
        setViewerCount(Number(item.viewerCount || 0));
        setError(String(item.errorMessage || ''));
        if (item.youtubeVideoId && !hasEditedUrlRef.current) {
          setYoutubeUrl(`https://www.youtube.com/watch?v=${item.youtubeVideoId}`);
        }
        if (item.scheduledAt && !hasEditedScheduleRef.current) {
          setScheduledAt(toLocalDateTimeInput(item.scheduledAt));
        }
      }
    };
    refresh();
    const timer = window.setInterval(refresh, 10000);
    return () => { active = false; window.clearInterval(timer); };
  }, [website.id]);

  const saveSettings = async () => {
    setWorking(true);
    setError('');
    try {
      await saveDraftPatch({ streamTitle, enableLiveStream: enabled, isLiveStreamEnabled: enabled });
      const res = await fetch('/api/livestream/status/enable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          websiteId: website.id,
          enabled,
          showReplay,
          scheduledAt,
          title: streamTitle,
          ...(youtubeUrl.trim() ? { youtubeVideoId: youtubeUrl.trim() } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to save livestream settings');
      hasEditedScheduleRef.current = false;
      hasEditedUrlRef.current = false;
      if (data.livestream) {
        setStatus(String(data.livestream.streamStatus || data.livestream.status || status));
        if (data.livestream.youtubeVideoId) {
          setVideoId(data.livestream.youtubeVideoId);
          setYoutubeUrl(`https://www.youtube.com/watch?v=${data.livestream.youtubeVideoId}`);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save livestream settings');
    } finally {
      setWorking(false);
    }
  };

  const goLiveWithUrl = async () => {
    if (!youtubeUrl.trim()) {
      setError('Paste your YouTube Live URL or Video ID first.');
      return;
    }
    setWorking(true);
    setError('');
    try {
      await saveDraftPatch({ streamTitle, enableLiveStream: true, isLiveStreamEnabled: true });
      const res = await fetch('/api/livestream/status/enable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          websiteId: website.id,
          enabled: true,
          showReplay,
          scheduledAt,
          title: streamTitle,
          youtubeVideoId: youtubeUrl.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to link YouTube Live URL');
      if (data.livestream) {
        setEnabled(true);
        setStatus(String(data.livestream.streamStatus || 'LIVE'));
        setVideoId(data.livestream.youtubeVideoId || null);
        if (data.livestream.youtubeVideoId) {
          setYoutubeUrl(`https://www.youtube.com/watch?v=${data.livestream.youtubeVideoId}`);
        }
      }
      hasEditedUrlRef.current = false;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to link YouTube Live URL');
    } finally {
      setWorking(false);
    }
  };

  const stopLivestream = async () => {
    setWorking(true);
    setError('');
    try {
      await saveDraftPatch({ enableLiveStream: false, isLiveStreamEnabled: false });
      const res = await fetch('/api/livestream/status/enable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ websiteId: website.id, enabled: false, showReplay }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to stop livestream');
      setEnabled(false);
      setStatus('DISABLED');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to stop livestream');
    } finally {
      setWorking(false);
    }
  };

  const statusColor = status === 'LIVE' ? 'error' : status === 'DISABLED' ? 'default' : 'success';

  return (
    <Stack spacing={3}>
      {savedMsg && <Alert severity="success">{savedMsg}</Alert>}
      {error && <Alert severity="error">{error}</Alert>}

      <Card>
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          <Stack spacing={2.5}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
              <Box>
                <Typography variant="h6" fontWeight={800}>Livestream Controls</Typography>
                <Typography variant="body2" color="text.secondary">
                  Go live from your phone or YouTube Studio, then paste the YouTube Live URL below.
                </Typography>
              </Box>
              <Chip label={(status || 'DISABLED').replaceAll('_', ' ')} color={statusColor} sx={{ fontWeight: 800 }} />
            </Stack>

            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
              <TextField label="Stream Title" value={streamTitle} onChange={(event) => setStreamTitle(event.target.value)} fullWidth />
              <TextField
                label="Scheduled Birthday Date & Time"
                type="datetime-local"
                value={scheduledAt}
                onChange={(event) => {
                  hasEditedScheduleRef.current = true;
                  setScheduledAt(event.target.value);
                }}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Stack>

            <TextField
              label="YouTube Live URL or Video ID"
              placeholder="https://www.youtube.com/watch?v=... or Video ID"
              value={youtubeUrl}
              onChange={(event) => {
                hasEditedUrlRef.current = true;
                setYoutubeUrl(event.target.value);
              }}
              fullWidth
            />

            <Stack direction="row" spacing={1.5} flexWrap="wrap" alignItems="center">
              <Button variant="outlined" startIcon={<SaveIcon />} disabled={saving || working} onClick={saveSettings}>Save Settings</Button>
              <Button variant="contained" startIcon={<VideocamIcon />} disabled={working || !youtubeUrl.trim()} onClick={goLiveWithUrl}>Go Live</Button>
              {working && <CircularProgress size={24} />}
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {videoId && (
        <Card>
          <CardContent sx={{ p: { xs: 2, md: 3 } }}>
            <Stack spacing={2}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="h6" fontWeight={800}>Live Preview</Typography>
                {status === 'LIVE' && <Chip label="LIVE" color="error" size="small" sx={{ fontWeight: 900 }} />}
              </Stack>
              <Box sx={{ position: 'relative', borderRadius: 3, overflow: 'hidden', bgcolor: '#111827', aspectRatio: '16 / 9', maxWidth: 720 }}>
                <iframe
                  src={`https://www.youtube.com/embed/${encodeURIComponent(videoId)}?rel=0`}
                  title={streamTitle || 'YouTube Live Preview'}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  style={{ width: '100%', height: '100%', border: 0 }}
                />
              </Box>
            </Stack>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} alignItems={{ sm: 'center' }}>
            <Box><Typography variant="caption" color="text.secondary">YouTube Video ID</Typography><Typography fontWeight={800}>{videoId || 'Not linked yet'}</Typography></Box>
            <Box><Typography variant="caption" color="text.secondary">Viewers</Typography><Typography fontWeight={800}>{viewerCount}</Typography></Box>
            <Box><Typography variant="caption" color="text.secondary">Replay</Typography><Typography fontWeight={800}>{showReplay ? 'Enabled' : 'Disabled'}</Typography></Box>
            {videoId && (
              <Button component="a" href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noopener noreferrer" startIcon={<LinkIcon />}>
                Open YouTube
              </Button>
            )}
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}

export default function LivestreamPage() {
  return (
    <WebsiteModuleShell
      title="Live Streaming"
      subtitle="Go live from your device on YouTube and paste your live URL to show it on your birthday website."
    >
      {(ctx) => <LivestreamForm {...ctx} />}
    </WebsiteModuleShell>
  );
}
