'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, Card, CardContent, Chip, CircularProgress, FormControlLabel, IconButton, Stack, Switch, TextField, Typography } from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import VideocamIcon from '@mui/icons-material/Videocam';
import StopCircleIcon from '@mui/icons-material/StopCircle';
import SwitchCameraIcon from '@mui/icons-material/SwitchCamera';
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
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const hasEditedScheduleRef = useRef(false);
  const [browserStreaming, setBrowserStreaming] = useState(false);
  const [manualYouTubeUrl, setManualYouTubeUrl] = useState('');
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

  const stopBrowserStream = async () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    mediaRecorderRef.current = null;
    setBrowserStreaming(false);
    await fetch('/api/livestream/relay/stop', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ websiteId: website.id }),
    }).catch(() => {});
  };

  const startBrowserStream = async () => {
    setError('');
    if (!streamRef.current) {
      await startCamera();
    }
    if (!streamRef.current) return;

    const startRes = await fetch('/api/livestream/relay/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ websiteId: website.id }),
    });
    const startData = await startRes.json().catch(() => ({}));
    if (!startRes.ok) {
      setError(startData.error || 'Failed to start browser stream relay');
      return;
    }

    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus')
      ? 'video/webm;codecs=vp8,opus'
      : 'video/webm';
    const recorder = new MediaRecorder(streamRef.current, {
      mimeType,
      videoBitsPerSecond: 2_500_000,
    });
    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        fetch(`/api/livestream/relay/chunk?websiteId=${encodeURIComponent(website.id)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/octet-stream' },
          body: event.data,
        }).catch(() => {});
      }
    };
    recorder.start(1000);
    mediaRecorderRef.current = recorder;
    setBrowserStreaming(true);
  };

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
        if (item.scheduledAt && !hasEditedScheduleRef.current) {
          setScheduledAt(toLocalDateTimeInput(item.scheduledAt));
        }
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
        body: JSON.stringify({ websiteId: website.id, enabled, showReplay, scheduledAt, title: streamTitle }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to save livestream settings');
      hasEditedScheduleRef.current = false;
      if (data.livestream) {
        setStatus(String(data.livestream.streamStatus || data.livestream.status || status));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save livestream settings');
    } finally {
      setWorking(false);
    }
  };

  const linkManualYouTube = async () => {
    if (!manualYouTubeUrl.trim()) return;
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
          youtubeVideoId: manualYouTubeUrl.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to link YouTube Live URL');
      if (data.livestream) {
        setEnabled(true);
        setStatus(String(data.livestream.streamStatus || 'LIVE'));
        setVideoId(data.livestream.youtubeVideoId || null);
      }
      setManualYouTubeUrl('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to link YouTube Live URL');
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
              <Chip label={(status || 'DISABLED').replaceAll('_', ' ')} color={statusColor} sx={{ fontWeight: 800 }} />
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
                onChange={(event) => {
                  hasEditedScheduleRef.current = true;
                  setScheduledAt(event.target.value);
                }}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Stack>

            <Stack direction="row" spacing={1.5} flexWrap="wrap">
              <Button variant="outlined" startIcon={<SaveIcon />} disabled={saving || working} onClick={saveSettings}>Save Settings</Button>
              <Button variant="contained" startIcon={<VideocamIcon />} disabled={!enabled || working || status === 'LIVE'} onClick={startLivestream}>Start Livestream</Button>
              <Button variant="contained" color="error" startIcon={<StopCircleIcon />} disabled={working || !['LIVE', 'CONNECTING', 'WAITING_FOR_BROADCAST', 'PREPARING'].includes(status)} onClick={stopLivestream}>Stop Livestream</Button>
            </Stack>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'center' }}>
              <TextField
                label="Or paste YouTube Studio Webcam Live URL / Video ID"
                placeholder="https://www.youtube.com/watch?v=... or Video ID"
                value={manualYouTubeUrl}
                onChange={(event) => setManualYouTubeUrl(event.target.value)}
                size="small"
                fullWidth
              />
              <Button variant="outlined" onClick={linkManualYouTube} disabled={working || !manualYouTubeUrl.trim()} sx={{ whiteSpace: 'nowrap' }}>
                Link YouTube Live
              </Button>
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
              <Button variant="outlined" startIcon={<VideocamIcon />} onClick={() => startCamera()} disabled={working || browserStreaming}>Request Camera</Button>
              {!browserStreaming ? (
                <Button
                  variant="contained"
                  color="secondary"
                  startIcon={<VideocamIcon />}
                  onClick={startBrowserStream}
                  disabled={working || !videoId}
                >
                  Stream from Browser
                </Button>
              ) : (
                <Button
                  variant="contained"
                  color="error"
                  startIcon={<StopCircleIcon />}
                  onClick={stopBrowserStream}
                >
                  Stop Browser Stream
                </Button>
              )}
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
