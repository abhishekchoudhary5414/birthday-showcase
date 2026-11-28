'use client';

import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Stack,
  Grid2 as Grid,
  Alert,
  Box,
  CircularProgress,
  Chip,
  Avatar,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import PhotoLibraryIcon from '@mui/icons-material/PhotoLibrary';
import IconButton from '@mui/material/IconButton';
import { WebsiteModuleShell, WebsiteItem } from '@/components/admin/WebsiteModuleShell';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';

async function compressImage(file: File, maxDim = 1600, quality = 0.8): Promise<File> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const ratio = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) return resolve(file);
          const compressed = new File([blob], file.name.replace(/\.[^.]+$/, '.webp'), {
            type: 'image/webp',
          });
          resolve(compressed);
        },
        'image/webp',
        quality
      );
    };
    img.onerror = () => resolve(file);
    img.src = URL.createObjectURL(file);
  });
}

function GalleryManager({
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
  const existing = (website.draftContent?.galleryImages as { url: string; caption: string }[]) || [];
  const badge = 'Memories in the Bamboo Forest';
  const title = 'Photo & Video Gallery';
  const description = '';
  const [images, setImages] = useState(existing.slice(0, 8));
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [uploadError, setUploadError] = useState('');

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (images.length >= 8) {
      setUploadError('Maximum 8 gallery images are allowed.');
      e.target.value = '';
      return;
    }

    setUploading(true);
    setUploadError('');
    setUploadStatus('Compressing image...');

    try {
      const compressed = await compressImage(file);
      const savedKb = Math.round((file.size - compressed.size) / 1024);
      setUploadStatus(
        `Compressed (${Math.round(compressed.size / 1024)} KB${
          savedKb > 0 ? `, saved ${savedKb} KB` : ''
        }). Uploading to Google Drive...`
      );

      const formData = new FormData();
      formData.append('file', compressed);
      formData.append('websiteId', website.id);
      formData.append('caption', caption);

      const res = await fetch('/api/media/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');

      const updated = [...images, { url: data.url, caption }].slice(0, 8);
      setImages(updated);
      setCaption('');

      const galleryResponse = await fetch('/api/gallery', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          websiteId: website.id,
          section: { badge, title, description },
          photos: updated.map((image) => ({
            title: image.caption,
            caption: image.caption,
            imageUrl: image.url,
            mediaType: 'PHOTO',
          })),
        }),
      });
      const galleryData = await galleryResponse.json();
      if (!galleryResponse.ok) throw new Error(galleryData.error || 'Failed to save gallery');

      await saveDraftPatch({
        gallerySection: { badge, title, description },
        galleryImages: updated,
      });
      setUploadStatus('Compressed & uploaded to Google Drive!');
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed');
      setUploadStatus('');
    } finally {
      setUploading(false);
    }
  };

  const [confirmDeleteIdx, setConfirmDeleteIdx] = useState<number | null>(null);

  const handleDeleteImage = async (index: number) => {
    const imageToDelete = images[index];
    if (!imageToDelete) return;

    setUploading(true);
    setUploadError('');
    setUploadStatus('Deleting image...');

    try {
      const res = await fetch('/api/media/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ websiteId: website.id, imageUrl: imageToDelete.url }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed');

      const updated = images.filter((_, i) => i !== index);
      setImages(updated);

      const galleryResponse = await fetch('/api/gallery', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          websiteId: website.id,
          section: { badge, title, description },
          photos: updated.map((image) => ({
            title: image.caption,
            caption: image.caption,
            imageUrl: image.url,
            mediaType: 'PHOTO',
          })),
        }),
      });
      const galleryData = await galleryResponse.json();
      if (!galleryResponse.ok) throw new Error(galleryData.error || 'Failed to save gallery');

      await saveDraftPatch({
        gallerySection: { badge, title, description },
        galleryImages: updated,
      });
      setUploadStatus('Image deleted successfully');
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : 'Delete failed');
      setUploadStatus('');
    } finally {
      setUploading(false);
    }
  };

  const isBarbie = /barbie|princess/i.test(website.theme.slug);
  const themeAccent = isBarbie ? '#d81b60' : '#2e7d32';
  const themeSoftBg = isBarbie ? 'rgba(216,27,96,0.06)' : '#f3f7f0';
  const themeSoftBorder = isBarbie ? 'rgba(216,27,96,0.2)' : '#e3eadf';

  return (
    <Stack spacing={3}>
      {savedMsg && <Alert severity="success">{savedMsg}</Alert>}
      {uploadStatus && <Alert severity="success">{uploadStatus}</Alert>}
      {uploadError && <Alert severity="error">{uploadError}</Alert>}

      <Card sx={{ borderRadius: 3.5, overflow: 'hidden', border: `1px solid ${themeSoftBorder}` }}>
        <Box sx={{ px: 3, py: 2, bgcolor: themeSoftBg, borderBottom: `1px solid ${themeSoftBorder}` }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Box>
              <Typography variant="h6" fontWeight={800}>
                Upload &amp; Compress Photo to Google Drive
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Photos are automatically compressed before uploading to your connected Google Drive.
              </Typography>
            </Box>
            <Chip
              size="small"
              label={`${images.length} / 8 Photos`}
              sx={{ bgcolor: themeAccent, color: '#ffffff', fontWeight: 700 }}
            />
          </Stack>
        </Box>
        <CardContent sx={{ p: 3 }}>
          <Stack spacing={2.5}>
            <TextField
              label="Photo Caption (optional)"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              fullWidth
              size="small"
            />
            <Button
              component="label"
              variant="contained"
              disabled={uploading || images.length >= 8}
              startIcon={uploading ? <CircularProgress size={18} /> : <CloudUploadIcon />}
              sx={{ alignSelf: 'flex-start', bgcolor: themeAccent, borderRadius: 2.5, px: 3, py: 1, fontWeight: 700 }}
            >
              {uploading ? 'Compressing & Uploading...' : 'Choose Photo to Compress & Upload'}
              <input type="file" accept="image/*" hidden onChange={handleFileUpload} />
            </Button>
          </Stack>
        </CardContent>
      </Card>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12 }}>
          <Typography variant="subtitle1" fontWeight={800}>{images.length} / 8 gallery images</Typography>
        </Grid>
        {images.map((img, idx) => (
          <Grid key={idx} size={{ xs: 12, sm: 6, md: 4 }}>
            <Card sx={{ position: 'relative' }}>
              <Box
                component="img"
                src={img.url}
                alt={img.caption || 'Gallery'}
                sx={{ width: '100%', height: 180, objectFit: 'cover' }}
              />
              <CardContent>
                <Typography variant="body2">{img.caption || 'Photo'}</Typography>
                <IconButton
                  size="small"
                  aria-label={`Delete ${img.caption || 'gallery photo'}`}
                  onClick={() => setConfirmDeleteIdx(idx)}
                  sx={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    bgcolor: '#ffffff',
                    color: '#c62828',
                    boxShadow: 2,
                    '&:hover': { bgcolor: '#ffebee' },
                  }}
                >
                  <DeleteOutlineIcon fontSize="small" />
                </IconButton>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
      <ConfirmDialog
        open={confirmDeleteIdx !== null}
        title="Delete Gallery Photo"
        message="Are you sure you want to delete this image? This action cannot be undone."
        confirmLabel="Delete Photo"
        loading={uploading}
        onClose={() => setConfirmDeleteIdx(null)}
        onConfirm={async () => {
          if (confirmDeleteIdx === null) return;
          const idx = confirmDeleteIdx;
          setConfirmDeleteIdx(null);
          await handleDeleteImage(idx);
        }}
      />
    </Stack>
  );
}

export default function GalleryPage() {
  return (
    <WebsiteModuleShell
      title="Gallery Management"
      subtitle="Compress and upload photos directly to your connected Google Drive."
    >
      {(ctx) => <GalleryManager {...ctx} />}
    </WebsiteModuleShell>
  );
}
