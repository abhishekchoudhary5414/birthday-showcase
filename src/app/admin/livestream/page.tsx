'use client';

import React, { useState } from 'react';
import { Card, CardContent, TextField, Button, Stack, Switch, FormControlLabel, Alert } from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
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
  const [liveStreamUrl, setLiveStreamUrl] = useState(String(c.liveStreamUrl || ''));
  const [streamTitle, setStreamTitle] = useState(String(c.streamTitle || 'Birthday Live Celebration'));
  const [enableLiveStream, setEnableLiveStream] = useState(Boolean(c.enableLiveStream));

  return (
    <Card>
      <CardContent sx={{ p: 3 }}>
        <Stack spacing={2.5} maxWidth="sm">
          {savedMsg && <Alert severity="success">{savedMsg}</Alert>}
          <FormControlLabel
            control={<Switch checked={enableLiveStream} onChange={(e) => setEnableLiveStream(e.target.checked)} />}
            label="Enable Live Streaming on Birthday Website"
          />
          <TextField label="Stream Title" value={streamTitle} onChange={(e) => setStreamTitle(e.target.value)} fullWidth />
          <TextField
            label="YouTube Live / Google Meet URL"
            value={liveStreamUrl}
            onChange={(e) => setLiveStreamUrl(e.target.value)}
            fullWidth
          />
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            disabled={saving}
            onClick={() => saveDraftPatch({ liveStreamUrl, streamTitle, enableLiveStream })}
            sx={{ alignSelf: 'flex-start' }}
          >
            Save Streaming Settings
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}

export default function LivestreamPage() {
  return (
    <WebsiteModuleShell
      title="Live Streaming"
      subtitle="Configure YouTube Live or Google Meet for remote guests."
    >
      {(ctx) => <LivestreamForm {...ctx} />}
    </WebsiteModuleShell>
  );
}
