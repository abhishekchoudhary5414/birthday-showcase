'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, Card, CardContent, Chip, CircularProgress, FormControlLabel, IconButton, Stack, Switch, TextField, Typography } from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import VideocamIcon from '@mui/icons-material/Videocam';
import StopCircleIcon from '@mui/icons-material/StopCircle';
import SwitchCameraIcon from '@mui/icons-material/SwitchCamera';
import LinkIcon from '@mui/icons-material/Link';
import { WebsiteModuleShell, WebsiteItem } from '@/components/admin/WebsiteModuleShell';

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
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [streamTitle, setStreamTitle] = useState(String(c.streamTitle || 'Birthday Live Celebration'));
  const [enabled, setEnabled] = useState(Boolean(c.enableLiveStream ?? c.isLiveStreamEnabled));
  const [showReplay, setShowReplay] = useState(true);
  const [status, setStatus] = useState('DISABLED');
  const [scheduledAt, setScheduledAt] = useState(String(c.eventDate && c.eventTime ? `${c.eventDate}T${c.eventTime}` : ''));
  const [videoId, setVideoId] = useState<string | null>(null);
  const [livestreamId, setLivestreamId] = useState<string | null>(null);
  const [viewerCount, setViewerCount] = useState(0);
  const [error, setError] = useState('');
  const [working, setWorking] = useState(false);
  const [cameraFacing, setCameraFacing] = useState<'environment' | 'user'>('environment');

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  };

  const startCamera = async (facing = cameraFacing) => {
    setError('');
    stopCamera();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch (err) {
      setError(err instanceof DOMException && err.name === 'NotAllowedError'
        ? 'Camera or microphone permission was denied. Allow access and try again.'
        : 'Unable to access the camera or microphone on this browser.');
    }
  };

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
        setLivestreamId(item.id || null);
        setViewerCount(Number(item.viewerCount || 0));
        setError(String(item.errorMessage || ''));
        if (item.scheduledAt) setScheduledAt(String(item.scheduledAt).slice(0, 16));
      }
    };
    refresh();
    const timer = window.setInterval(refresh, 10000);
    return () => { active = false; window.clearInterval(timer); stopCamera(); };
  }, [website.id]);

  const saveSettings = async () => {
    setWorking(true);
    setError('');
    try {
      await saveDraftPatch({ streamTitle, enableLiveStream: enabled, isLiveStreamEnabled: enabled });
      const res = await fetch('/api/livestream/status/enable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ websiteId: website.id, enabled, showReplay }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to save livestream settings');
      setStatus(data.livestream.status);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save livestream settings');
    } finally {
      setWorking(false);
    }
  };

  const startLivestream = async () => {
    setWorking(true);
    setError('');
    try {
      await startCamera();
      const res = await fetch('/api/livestream/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          websiteId: website.id,
          title: streamTitle,
          description: `Live birthday celebration for ${website.title}`,
          privacyStatus: 'public',
          scheduledStartTime: scheduledAt ? new Date(scheduledAt).toISOString() : new Date().toISOString(),
          showReplay,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to start livestream');
      setStatus(data.livestream.status);
      setVideoId(data.livestream.youtubeVideoId || null);
      setError('Broadcast created. Open YouTube Live Control Room or use a compatible encoder to publish your camera and microphone. Creating a broadcast does not stream the camera automatically.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start livestream');
    } finally {
      setWorking(false);
    }
  };

  const stopLivestream = async () => {
    setWorking(true);
    setError('');
    try {
      const res = await fetch('/api/livestream/end', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ livestreamId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to stop livestream');
      stopCamera();
      setStatus(data.livestream.status);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to stop livestream');
    } finally {
      setWorking(false);
    }
  };

  const switchCamera = async () => {
    const next = cameraFacing === 'environment' ? 'user' : 'environment';
    setCameraFacing(next);
    await startCamera(next);
  };

  const statusColor = status === 'LIVE' ? 'error' : status === 'FAILED' ? 'error' : status === 'ENDED' ? 'default' : 'success';

  return (
    <Stack spacing={3}>
      {savedMsg && <Alert severity="success">{savedMsg}</Alert>}
      {error && <Alert severity={status === 'LIVE' ? 'info' : 'error'}>{error}</Alert>}
      <Card>
        <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
          <Stack spacing={2.5}>
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={2}>
              <Box>
                <Typography variant="h6" fontWeight={800}>Livestream Controls</Typography>
                <Typography variant="body2" color="text.secondary">Your connected YouTube channel • This birthday website only</Typography>
              </Box>
              <Chip label={status.replaceAll('_', ' ')} color={statusColor} sx={{ fontWeight: 800 }} />
            </Stack>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <FormControlLabel
                control={<Switch checked={enabled} onChange={(event) => setEnabled(event.target.checked)} />}
                label="Enable livestream"
              />
              <FormControlLabel
                control={<Switch checked={showReplay} onChange={(event) => setShowReplay(event.target.checked)} />}
                label="Show replay after event"
              />
            </Stack>

            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
              <TextField label="Stream Title" value={streamTitle} onChange={(event) => setStreamTitle(event.target.value)} fullWidth />
              <TextField
                label="Scheduled Birthday Date & Time"
                type="datetime-local"
                value={scheduledAt}
                onChange={(event) => setScheduledAt(event.target.value)}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Stack>

            <Stack direction="row" spacing={1.5} flexWrap="wrap">
              <Button variant="outlined" startIcon={<SaveIcon />} disabled={saving || working} onClick={saveSettings}>Save Settings</Button>
              <Button variant="contained" startIcon={<VideocamIcon />} disabled={!enabled || working || status === 'LIVE'} onClick={startLivestream}>Start Livestream</Button>
              <Button variant="contained" color="error" startIcon={<StopCircleIcon />} disabled={working || !['LIVE', 'CONNECTING', 'WAITING_FOR_BROADCAST', 'PREPARING'].includes(status)} onClick={stopLivestream}>Stop Livestream</Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          <Stack spacing={2}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="h6" fontWeight={800}>Camera Preview</Typography>
              <IconButton onClick={switchCamera} aria-label="Switch camera" disabled={working}><SwitchCameraIcon /></IconButton>
            </Stack>
            <Box sx={{ position: 'relative', borderRadius: 3, overflow: 'hidden', bgcolor: '#111827', aspectRatio: '16 / 9', maxWidth: 720 }}>
              <video ref={videoRef} muted playsInline style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              {status === 'LIVE' && <Chip label="LIVE" color="error" size="small" sx={{ position: 'absolute', top: 12, left: 12, fontWeight: 900 }} />}
            </Box>
            <Stack direction="row" spacing={2} flexWrap="wrap">
              <Button variant="outlined" startIcon={<VideocamIcon />} onClick={() => startCamera()} disabled={working}>Request Camera</Button>
              {working && <CircularProgress size={28} />}
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
            <Box><Typography variant="caption" color="text.secondary">YouTube Video ID</Typography><Typography fontWeight={800}>{videoId || 'Not created yet'}</Typography></Box>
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
      subtitle="Create and manage livestream broadcasts on your connected YouTube channel."
    >
      {(ctx) => <LivestreamForm {...ctx} />}
    </WebsiteModuleShell>
  );
}
