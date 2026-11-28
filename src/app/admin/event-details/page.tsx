'use client';

import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  TextField,
  Button,
  Stack,
  Grid2 as Grid,
  Alert,
  Box,
  Typography,
  CircularProgress,
  MenuItem,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { WebsiteModuleShell, WebsiteItem } from '@/components/admin/WebsiteModuleShell';

function EventDetailsForm({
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
  const [form, setForm] = useState({
    childName: String(c.childName || c.celebrantName || ''),
    age: Number(c.age || 1),
    tagline: String(c.tagline || c.royalTitle || ''),
    dressCode: String(c.dressCode || 'Lavender, Rose Gold, or Imperial Ball Attire'),
    eventDate: String(c.eventDate || ''),
    eventTime: String(c.eventTime || ''),
    timezone: String(c.timezone || '+05:30'),
    venueName: String(c.venueName || ''),
    venueAddress: String(c.venueAddress || ''),
    googleMapsUrl: String(c.googleMapsUrl || ''),
    contactPhone: String(c.contactPhone || ''),
    contactEmail: String(c.contactEmail || ''),
    childPhotoUrl: String(c.childPhotoUrl || c.celebrantPhoto || ''),
  });
  const [uploadingHero, setUploadingHero] = useState(false);
  const [heroError, setHeroError] = useState('');

  const handleHeroUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingHero(true);
    setHeroError('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('websiteId', website.id);
      formData.append('caption', 'Hero Section Photo');
      const res = await fetch('/api/media/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      const updated = { ...form, childPhotoUrl: data.url, celebrantPhoto: data.url };
      setForm((prev) => ({ ...prev, childPhotoUrl: data.url }));
      await saveDraftPatch(updated);
    } catch (err: unknown) {
      setHeroError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploadingHero(false);
    }
  };

  useEffect(() => {
    const d = website.draftContent || {};
    setForm({
      childName: String(d.childName || d.celebrantName || ''),
      age: Number(d.age || 1),
      tagline: String(d.tagline || d.royalTitle || ''),
      dressCode: String(d.dressCode || 'Lavender, Rose Gold, or Imperial Ball Attire'),
      eventDate: String(d.eventDate || ''),
      eventTime: String(d.eventTime || ''),
      timezone: String(d.timezone || '+05:30'),
      venueName: String(d.venueName || ''),
      venueAddress: String(d.venueAddress || ''),
      googleMapsUrl: String(d.googleMapsUrl || ''),
      contactPhone: String(d.contactPhone || ''),
      contactEmail: String(d.contactEmail || ''),
      childPhotoUrl: String(d.childPhotoUrl || d.celebrantPhoto || ''),
    });
  }, [website.id, website.draftContent]);

  return (
    <Card>
      <CardContent sx={{ p: 3 }}>
        <Stack spacing={3}>
          {savedMsg && <Alert severity="success">{savedMsg}</Alert>}
          {heroError && <Alert severity="error">{heroError}</Alert>}
          <Box sx={{ p: 2, border: '1px dashed var(--border)', borderRadius: 2 }}>
            <Typography variant="subtitle2" fontWeight={700} gutterBottom>
              Hero Section Photo (Uploads to Google Drive)
            </Typography>
            <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
              {form.childPhotoUrl && (
                <>
                  <Box
                    component="img"
                    src={form.childPhotoUrl}
                    alt="Hero Preview"
                    sx={{ width: 96, height: 96, borderRadius: 2, objectFit: 'cover', border: '1px solid var(--border)' }}
                  />
                  <Button
                    variant="outlined"
                    color="error"
                    size="small"
                    startIcon={<DeleteOutlineIcon />}
                    onClick={async () => {
                      const updated = { ...form, childPhotoUrl: '', celebrantPhoto: '' };
                      setForm((prev) => ({ ...prev, childPhotoUrl: '' }));
                      await saveDraftPatch(updated);
                    }}
                  >
                    Delete Photo
                  </Button>
                </>
              )}
              <Button
                component="label"
                variant="outlined"
                disabled={uploadingHero}
                startIcon={uploadingHero ? <CircularProgress size={16} /> : <CloudUploadIcon />}
              >
                {uploadingHero ? 'Uploading...' : 'Upload Hero Photo'}
                <input type="file" accept="image/*" hidden onChange={handleHeroUpload} />
              </Button>
            </Stack>
          </Box>
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                label="Birthday Star Name"
                value={form.childName}
                onChange={(e) => setForm({ ...form, childName: e.target.value })}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                label="Turning Age"
                type="number"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: Number(e.target.value) })}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                label="Event Title / Tagline"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                label="Theme & Dress Code"
                value={form.dressCode}
                onChange={(e) => setForm({ ...form, dressCode: e.target.value })}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                label="Event Date"
                type="date"
                InputLabelProps={{ shrink: true }}
                value={form.eventDate}
                onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                label="Event Time"
                type="time"
                InputLabelProps={{ shrink: true }}
                value={form.eventTime}
                onChange={(e) => setForm({ ...form, eventTime: e.target.value })}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                select
                label="Timezone"
                value={form.timezone}
                onChange={(e) => setForm({ ...form, timezone: e.target.value })}
                fullWidth
              >
                <MenuItem value="+05:30">India (IST, UTC+05:30)</MenuItem>
                <MenuItem value="+00:00">London (UTC+00:00)</MenuItem>
                <MenuItem value="-05:00">New York (EST, UTC-05:00)</MenuItem>
                <MenuItem value="-08:00">Los Angeles (PST, UTC-08:00)</MenuItem>
                <MenuItem value="+04:00">Dubai (GST, UTC+04:00)</MenuItem>
                <MenuItem value="+11:00">Sydney (AEDT, UTC+11:00)</MenuItem>
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                label="Venue Name"
                value={form.venueName}
                onChange={(e) => setForm({ ...form, venueName: e.target.value })}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                label="Google Maps URL"
                value={form.googleMapsUrl}
                onChange={(e) => setForm({ ...form, googleMapsUrl: e.target.value })}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Venue Address"
                multiline
                rows={2}
                value={form.venueAddress}
                onChange={(e) => setForm({ ...form, venueAddress: e.target.value })}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                label="Contact Phone"
                value={form.contactPhone}
                onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                label="Contact Email"
                value={form.contactEmail}
                onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                fullWidth
              />
            </Grid>
          </Grid>
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            disabled={saving}
            onClick={() =>
              saveDraftPatch({
                ...form,
                celebrantName: form.childName,
                royalTitle: form.tagline,
              })
            }
            sx={{ alignSelf: 'flex-start' }}
          >
            {saving ? 'Saving...' : 'Save & Publish Event Details'}
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}

export default function EventDetailsPage() {
  return (
    <WebsiteModuleShell
      title="Event Details"
      subtitle="Configure the birthday star, schedule, venue, and contact information."
    >
      {(ctx) => <EventDetailsForm {...ctx} />}
    </WebsiteModuleShell>
  );
}
