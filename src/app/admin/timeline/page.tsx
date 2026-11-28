'use client';

import React, { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  IconButton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import SaveIcon from '@mui/icons-material/Save';
import { WebsiteModuleShell, WebsiteItem } from '@/components/admin/WebsiteModuleShell';

interface TimelineItem {
  id: number;
  month: string;
  date: string;
  title: string;
  description: string;
  imageUrl: string;
  tag: string;
}

const emptyItem = (): TimelineItem => ({
  id: Date.now(),
  month: '',
  date: '',
  title: '',
  description: '',
  imageUrl: '',
  tag: '',
});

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
  const existing = (website.draftContent?.timeline as TimelineItem[]) || [];
  const [items, setItems] = useState<TimelineItem[]>(existing);
  const [draft, setDraft] = useState<TimelineItem>(emptyItem());
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setItems(((website.draftContent?.timeline as TimelineItem[]) || []).map((item, index) => ({
      ...item,
      id: Number(item.id) || index + 1,
      month: item.month || '',
      date: item.date || '',
      title: item.title || '',
      description: item.description || '',
      imageUrl: item.imageUrl || '',
      tag: item.tag || '',
    })));
  }, [website.id, website.draftContent]);

  const persist = async (next: TimelineItem[]) => {
    setItems(next);

    const response = await fetch('/api/timeline', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ websiteId: website.id, timeline: next }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Failed to save timeline');
    }

    await saveDraftPatch({ timeline: next });
  };

  const updateItem = (index: number, field: keyof TimelineItem, value: string) => {
    setItems((current) => current.map((item, itemIndex) => (
      itemIndex === index ? { ...item, [field]: value } : item
    )));
  };

  const uploadImage = async (file: File | undefined, targetIndex?: number) => {
    if (!file) return;
    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('websiteId', website.id);
      formData.append('caption', 'Timeline milestone photo');

      const response = await fetch('/api/media/upload', { method: 'POST', body: formData });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Image upload failed');

      if (targetIndex === undefined) {
        setDraft((current) => ({ ...current, imageUrl: data.url }));
      } else {
        setItems((current) => current.map((item, index) => (
          index === targetIndex ? { ...item, imageUrl: data.url } : item
        )));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const addItem = () => {
    if (items.length >= 5) {
      setError('Maximum 5 timeline milestones are allowed.');
      return;
    }

    if (!draft.title.trim()) {
      setError('Milestone title is required');
      return;
    }

    const next = [...items, { ...draft, id: items.length + 1, title: draft.title.trim() }];
    void persist(next);
    setDraft(emptyItem());
  };

  const deleteItem = (index: number) => {
    const next = items.filter((_, itemIndex) => itemIndex !== index).map((item, itemIndex) => ({
      ...item,
      id: itemIndex + 1,
    }));
    void persist(next);
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;

    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    const numbered = next.map((item, itemIndex) => ({ ...item, id: itemIndex + 1 }));
    void persist(numbered);
  };

  const isBarbie = /barbie|princess/i.test(website.theme.slug);
  const themeAccent = isBarbie ? '#d81b60' : '#2e7d32';
  const themeSoftBg = isBarbie ? 'rgba(216,27,96,0.06)' : '#f3f7f0';
  const themeSoftBorder = isBarbie ? 'rgba(216,27,96,0.2)' : '#e3eadf';

  return (
    <Stack spacing={3}>
      {savedMsg && <Alert severity="success">{savedMsg}</Alert>}
      {error && <Alert severity="error" onClose={() => setError('')}>{error}</Alert>}

      <Card sx={{ borderRadius: 3.5, overflow: 'hidden', border: `1px solid ${themeSoftBorder}` }}>
        <Box sx={{ px: 3, py: 2, bgcolor: themeSoftBg, borderBottom: `1px solid ${themeSoftBorder}` }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Box>
              <Typography variant="h6" fontWeight={800}>Add milestone moment</Typography>
              <Typography variant="body2" color="text.secondary">Create a new milestone for the birthday journey.</Typography>
            </Box>
            <Chip
              size="small"
              label={`${items.length} / 5 Milestones`}
              sx={{ bgcolor: themeAccent, color: '#ffffff', fontWeight: 700 }}
            />
          </Stack>
        </Box>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.35fr 0.85fr' }, gap: 3, alignItems: 'start' }}>
            <Stack spacing={2.5}>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
                <TextField label="Milestone title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} fullWidth size="small" />
                <TextField label="Growth stage / month" value={draft.month} onChange={(e) => setDraft({ ...draft, month: e.target.value })} placeholder="Month 1" fullWidth size="small" />
                <TextField label="Date / month" type="date" InputLabelProps={{ shrink: true }} value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} fullWidth size="small" />
                <TextField label="Badge / tag" value={draft.tag} onChange={(e) => setDraft({ ...draft, tag: e.target.value })} placeholder="Arrival Day" fullWidth size="small" />
              </Box>

              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                <Typography variant="caption" color="text.secondary" fontWeight={700}>
                  Quick Tags:
                </Typography>
                {['Arrival Day', 'First Smile', 'First Steps', '1st Birthday'].map((tag) => (
                  <Chip
                    key={tag}
                    label={tag}
                    size="small"
                    variant={draft.tag === tag ? 'filled' : 'outlined'}
                    color={draft.tag === tag ? (isBarbie ? 'secondary' : 'success') : 'default'}
                    onClick={() => setDraft({ ...draft, tag })}
                  />
                ))}
              </Stack>

              <TextField
                label="Milestone description"
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                multiline
                rows={3}
                fullWidth
              />

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
                <Button component="label" variant="outlined" startIcon={uploading ? <CircularProgress size={16} /> : <CloudUploadIcon />} disabled={uploading} sx={{ borderRadius: 2, fontWeight: 700 }}>
                  Upload timeline photo
                  <input type="file" accept="image/*" hidden onChange={(e) => uploadImage(e.target.files?.[0])} />
                </Button>
                <TextField
                  label="Photo URL"
                  value={draft.imageUrl}
                  onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })}
                  size="small"
                  sx={{ flex: 1 }}
                />
              </Stack>

              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={addItem}
                disabled={saving || items.length >= 5}
                sx={{ alignSelf: 'flex-start', bgcolor: themeAccent, borderRadius: 2.5, px: 3, py: 1, fontWeight: 700 }}
              >
                {items.length >= 5 ? 'Maximum 5 milestones reached' : `Add milestone (${items.length}/5)`}
              </Button>
            </Stack>

            {/* Live Milestone Preview */}
            <Box sx={{ p: 2.5, borderRadius: 3, border: `1px solid ${themeSoftBorder}`, bgcolor: themeSoftBg }}>
              <Typography variant="caption" color="text.secondary" fontWeight={700} display="block" mb={1.5}>
                LIVE MILESTONE PREVIEW
              </Typography>
              <Card sx={{ borderRadius: 3, overflow: 'hidden' }}>
                {draft.imageUrl ? (
                  <Box component="img" src={draft.imageUrl} alt="Preview" sx={{ width: '100%', height: 150, objectFit: 'cover' }} />
                ) : (
                  <Box sx={{ height: 130, bgcolor: 'rgba(0,0,0,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'text.secondary', fontSize: 13 }}>
                    Milestone photo preview
                  </Box>
                )}
                <CardContent sx={{ p: 2 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                    <Chip size="small" label={draft.tag || 'Milestone'} sx={{ bgcolor: themeSoftBg, color: themeAccent, fontWeight: 700 }} />
                    <Typography variant="caption" color="text.secondary" fontWeight={600}>
                      {draft.month || draft.date || 'Month 1'}
                    </Typography>
                  </Stack>
                  <Typography variant="subtitle1" fontWeight={800}>
                    {draft.title || 'Milestone Title'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" mt={0.5}>
                    {draft.description || 'Your milestone story will appear here...'}
                  </Typography>
                </CardContent>
              </Card>
            </Box>
          </Box>
        </CardContent>
      </Card>

      <Stack spacing={2}>
        {items.map((item, index) => (
          <Card key={item.id} sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Chip label={index + 1} size="small" color="success" sx={{ fontWeight: 800 }} />
                  <Typography variant="h6" fontWeight={800}>Milestone {index + 1}</Typography>
                </Stack>
                <Stack direction="row">
                  <IconButton aria-label="Move up" disabled={index === 0} onClick={() => moveItem(index, -1)}><ArrowUpwardIcon /></IconButton>
                  <IconButton aria-label="Move down" disabled={index === items.length - 1} onClick={() => moveItem(index, 1)}><ArrowDownwardIcon /></IconButton>
                  <IconButton aria-label="Delete milestone" color="error" onClick={() => deleteItem(index)}><DeleteOutlineIcon /></IconButton>
                </Stack>
              </Stack>

              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '220px 1fr' }, gap: 2.5 }}>
                <Stack spacing={1.5} alignItems="center">
                  {item.imageUrl ? (
                    <Box component="img" src={item.imageUrl} alt={item.title} sx={{ width: '100%', height: 150, objectFit: 'cover', borderRadius: 2 }} />
                  ) : (
                    <Box sx={{ width: '100%', height: 150, borderRadius: 2, bgcolor: '#f1f5ed', display: 'grid', placeItems: 'center', color: '#789b63' }}>No photo</Box>
                  )}
                  <Button component="label" size="small" variant="outlined" startIcon={<CloudUploadIcon />} disabled={uploading}>
                    Change photo
                    <input type="file" accept="image/*" hidden onChange={(e) => uploadImage(e.target.files?.[0], index)} />
                  </Button>
                  <TextField
                    label="Photo URL"
                    value={item.imageUrl}
                    onChange={(e) => updateItem(index, 'imageUrl', e.target.value)}
                    size="small"
                    fullWidth
                  />
                </Stack>

                <Stack spacing={2}>
                  <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
                    <TextField label="Milestone title" value={item.title} onChange={(e) => updateItem(index, 'title', e.target.value)} fullWidth />
                    <TextField label="Growth stage / month" value={item.month} onChange={(e) => updateItem(index, 'month', e.target.value)} fullWidth />
                    <TextField label="Date / month" value={item.date} onChange={(e) => updateItem(index, 'date', e.target.value)} fullWidth />
                    <TextField label="Badge / tag" value={item.tag} onChange={(e) => updateItem(index, 'tag', e.target.value)} fullWidth />
                  </Box>
                  <TextField label="Description" value={item.description} onChange={(e) => updateItem(index, 'description', e.target.value)} multiline rows={3} fullWidth />
                  <Button
                    variant="contained"
                    startIcon={<SaveIcon />}
                    onClick={() => void persist(items)}
                    disabled={saving}
                    sx={{ alignSelf: 'flex-start' }}
                  >
                    Save changes
                  </Button>
                </Stack>
              </Box>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </Stack>
  );
}

export default function TimelinePage() {
  return (
    <WebsiteModuleShell
      title="Timeline Photos"
      subtitle="Create, upload, edit, reorder, and publish birthday milestone moments."
    >
      {(ctx) => <TimelineManager {...ctx} />}
    </WebsiteModuleShell>
  );
}
