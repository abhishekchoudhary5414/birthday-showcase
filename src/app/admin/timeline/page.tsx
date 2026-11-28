'use client';

import React, { useState } from 'react';
import { Card, CardContent, Typography, TextField, Button, Stack, Alert } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { WebsiteModuleShell, WebsiteItem } from '@/components/admin/WebsiteModuleShell';

function TimelineManager({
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
  const existing = (website.draftContent?.timeline as { title: string; date: string; imageUrl: string }[]) || [];
  const [items, setItems] = useState(existing);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const handleAdd = async () => {
    if (!title.trim()) return;
    const updated = [...items, { title, date, imageUrl }];
    setItems(updated);
    setTitle('');
    setDate('');
    setImageUrl('');
    await saveDraftPatch({ timeline: updated });
  };

  return (
    <Stack spacing={3}>
      {savedMsg && <Alert severity="success">{savedMsg}</Alert>}
      <Card>
        <CardContent>
          <Typography variant="h6" fontWeight={700} mb={2}>
            Add Milestone Moment
          </Typography>
          <Stack spacing={2}>
            <TextField label="Milestone Title" value={title} onChange={(e) => setTitle(e.target.value)} fullWidth />
            <TextField label="Date / Month" value={date} onChange={(e) => setDate(e.target.value)} fullWidth />
            <TextField label="Photo URL" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} fullWidth />
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              disabled={saving}
              onClick={handleAdd}
              sx={{ alignSelf: 'flex-start' }}
            >
              Add Milestone
            </Button>
          </Stack>
        </CardContent>
      </Card>
      {items.map((item, idx) => (
        <Card key={idx}>
          <CardContent>
            <Typography fontWeight={700}>{item.title}</Typography>
            <Typography variant="caption" color="text.secondary">{item.date}</Typography>
          </CardContent>
        </Card>
      ))}
    </Stack>
  );
}

export default function TimelinePage() {
  return (
    <WebsiteModuleShell
      title="Timeline Photos"
      subtitle="Manage milestone moments displayed in your birthday timeline."
    >
      {(ctx) => <TimelineManager {...ctx} />}
    </WebsiteModuleShell>
  );
}
