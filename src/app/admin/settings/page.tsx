'use client';

import React, { useState } from 'react';
import { Card, CardContent, TextField, Button, Stack, Alert } from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import { WebsiteModuleShell, WebsiteItem } from '@/components/admin/WebsiteModuleShell';

function SettingsForm({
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
  const [seoTitle, setSeoTitle] = useState(String(c.seoTitle || website.title));
  const [seoDescription, setSeoDescription] = useState(String(c.seoDescription || ''));

  return (
    <Card>
      <CardContent sx={{ p: 3 }}>
        <Stack spacing={2.5} maxWidth="sm">
          {savedMsg && <Alert severity="success">{savedMsg}</Alert>}
          <TextField label="SEO Title" value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} fullWidth />
          <TextField
            label="SEO Description"
            multiline
            rows={3}
            value={seoDescription}
            onChange={(e) => setSeoDescription(e.target.value)}
            fullWidth
          />
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            disabled={saving}
            onClick={() => saveDraftPatch({ seoTitle, seoDescription })}
            sx={{ alignSelf: 'flex-start' }}
          >
            Save Settings
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}

export default function SettingsPage() {
  return (
    <WebsiteModuleShell
      title="Website Settings"
      subtitle="Configure SEO metadata, visibility, and website preferences."
    >
      {(ctx) => <SettingsForm {...ctx} />}
    </WebsiteModuleShell>
  );
}
