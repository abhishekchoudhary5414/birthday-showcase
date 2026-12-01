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
    instagramHashtag: String(c.instagramHashtag || c.hashtag || '#birthday'),
    childPhotoUrl: String(c.childPhotoUrl || c.celebrantPhoto || ''),
  });
  const [uploadingHero, setUploadingHero] = useState(false);
  const [heroError, setHeroError] = useState('');

  const compressImage = (file: File, maxDim = 1280, quality = 0.82): Promise<File> =>
    new Promise((resolve) => {
      if (!file.type.startsWith('image/')) {
        resolve(file);
        return;
      }
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve(file);
              return;
            }
            const compressed = new File(
              [blob],
              file.name.replace(/\.[^.]+$/, '.jpg'),
              { type: 'image/jpeg' }
            );
            resolve(compressed);
          },
          'image/jpeg',
          quality
        );
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(file);
      };
      img.src = url;
    });

  const handleHeroUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;
    setUploadingHero(true);
    setHeroError('');
    try {
      const file = await compressImage(rawFile);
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
      instagramHashtag: String(d.instagramHashtag || d.hashtag || '#birthday'),
      childPhotoUrl: String(d.childPhotoUrl || d.celebrantPhoto || ''),
    });
  }, [website.id, website.draftContent]);

  const isBarbie = /barbie|princess/i.test(website.theme.slug);
  const bannerGradient = isBarbie
    ? 'linear-gradient(135deg, #ad1457 0%, #d81b60 60%, #ec407a 100%)'
    : 'linear-gradient(135deg, #1b5e20 0%, #2e7d32 60%, #43a047 100%)';
  const bannerShadow = isBarbie
    ? '0 12px 28px rgba(216, 27, 96, 0.22)'
    : '0 12px 28px rgba(46, 125, 50, 0.2)';

  return (
    <Stack spacing={3}>
      {savedMsg && <Alert severity="success" sx={{ borderRadius: 2.5 }}>{savedMsg}</Alert>}
      {heroError && <Alert severity="error" sx={{ borderRadius: 2.5 }}>{heroError}</Alert>}

      {/* Live Event Preview Strip */}
      <Card
        sx={{
          borderRadius: 4,
          background: bannerGradient,
          color: '#ffffff',
          boxShadow: bannerShadow,
        }}
      >
        <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2.5} alignItems={{ xs: 'flex-start', sm: 'center' }} justifyContent="space-between">
            <Stack direction="row" spacing={2} alignItems="center">
              {form.childPhotoUrl ? (
                <Box
                  component="img"
                  src={form.childPhotoUrl}
                  alt="Hero"
                  sx={{ width: 64, height: 64, borderRadius: 3, objectFit: 'cover', border: '2px solid rgba(255,255,255,0.6)' }}
                />
              ) : (
                <Box
                  sx={{
                    width: 64,
                    height: 64,
                    borderRadius: 3,
                    bgcolor: 'rgba(255,255,255,0.18)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 28,
                  }}
                >
                  🎂
                </Box>
              )}
              <Box>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8 }}>
                  Live Event Summary
                </Typography>
                <Typography variant="h5" fontWeight={800}>
                  {form.childName || 'Birthday Star'} {form.age ? `• Turning ${form.age}` : ''}
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.88)' }}>
                  {form.tagline || 'Birthday Celebration'} • {form.eventDate || 'Date TBD'} {form.eventTime ? `at ${form.eventTime}` : ''}
                </Typography>
              </Box>
            </Stack>
            {form.googleMapsUrl && (
              <Button
                href={form.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="contained"
                size="small"
                sx={{
                  bgcolor: 'rgba(255,255,255,0.2)',
                  color: '#ffffff',
                  fontWeight: 700,
                  borderRadius: 2.5,
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.32)' },
                }}
              >
                Open Venue Map ↗
              </Button>
            )}
          </Stack>
        </CardContent>
      </Card>

      {/* Hero Photo & Celebration Identity */}
      <Card sx={{ borderRadius: 3.5 }}>
        <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
          <Typography variant="h6" fontWeight={800} mb={2}>
            Celebration Identity &amp; Hero Photo
          </Typography>
          <Box
            sx={{
              p: 2.5,
              mb: 3,
              border: '1px dashed rgba(46, 125, 50, 0.3)',
              borderRadius: 3,
              bgcolor: 'rgba(46, 125, 50, 0.03)',
            }}
          >
            <Typography variant="subtitle2" fontWeight={700} gutterBottom>
              Hero Section Photo (Uploads to Google Drive)
            </Typography>
            <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap" useFlexGap>
              {form.childPhotoUrl && (
                <>
                  <Box
                    component="img"
                    src={form.childPhotoUrl}
                    alt="Hero Preview"
                    sx={{
                      width: 96,
                      height: 96,
                      borderRadius: 3,
                      objectFit: 'cover',
                      border: '2px solid rgba(46, 125, 50, 0.25)',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                    }}
                  />
                  <Button
                    variant="outlined"
                    color="error"
                    size="small"
                    startIcon={<DeleteOutlineIcon />}
                    sx={{ borderRadius: 2 }}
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
                sx={{ borderRadius: 2, fontWeight: 700 }}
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
          </Grid>
        </CardContent>
      </Card>

      {/* Date, Time & Venue */}
      <Card sx={{ borderRadius: 3.5 }}>
        <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
          <Typography variant="h6" fontWeight={800} mb={2.5}>
            Schedule &amp; Venue
          </Typography>
          <Grid container spacing={2.5}>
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
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                label="Instagram Hashtag"
                value={form.instagramHashtag}
                placeholder="#birthday"
                helperText="Enter one hashtag such as #birthdayjaya. The # symbol is optional."
                onChange={(e) => {
                  const value = e.target.value.trim().replace(/\s+/g, '').replace(/[^A-Za-z0-9#_]/g, '');
                  setForm({ ...form, instagramHashtag: value.startsWith('#') ? value : `#${value}` });
                }}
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
            sx={{ alignSelf: 'flex-start', mt: 3, px: 3.5, py: 1.2, borderRadius: 2.5, fontWeight: 700 }}
          >
            {saving ? 'Saving...' : 'Save & Publish Event Details'}
          </Button>
        </CardContent>
      </Card>
    </Stack>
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
