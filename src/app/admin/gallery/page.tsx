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
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import AddIcon from '@mui/icons-material/Add';
import { WebsiteModuleShell, WebsiteItem } from '@/components/admin/WebsiteModuleShell';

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
  const [images, setImages] = useState(existing);
  const [url, setUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [uploadError, setUploadError] = useState('');

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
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

      setImages((prev) => [...prev, { url: data.url, caption }]);
      setCaption('');
      setUploadStatus('Compressed & uploaded to Google Drive!');
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed');
      setUploadStatus('');
    } finally {
      setUploading(false);
    }
  };

  const handleAddUrl = async () => {
    if (!url.trim()) return;
    const updated = [...images, { url, caption }];
    setImages(updated);
    setUrl('');
    setCaption('');
    await saveDraftPatch({ galleryImages: updated });
  };

  return (
    <Stack spacing={3}>
      {savedMsg && <Alert severity="success">{savedMsg}</Alert>}
      {uploadStatus && <Alert severity="success">{uploadStatus}</Alert>}
      {uploadError && <Alert severity="error">{uploadError}</Alert>}

      <Card>
        <CardContent>
          <Typography variant="h6" fontWeight={700} mb={2}>
            Upload &amp; Compress Photo to Google Drive
          </Typography>
          <Stack spacing={2}>
            <TextField
              label="Photo Caption (optional)"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              fullWidth
            />
            <Button
              component="label"
              variant="contained"
              disabled={uploading}
              startIcon={uploading ? <CircularProgress size={18} /> : <CloudUploadIcon />}
              sx={{ alignSelf: 'flex-start' }}
            >
              {uploading ? 'Compressing & Uploading...' : 'Choose Photo to Compress & Upload'}
              <input type="file" accept="image/*" hidden onChange={handleFileUpload} />
            </Button>
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="h6" fontWeight={700} mb={2}>
            Or Add by Image URL
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              label="Image URL"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              fullWidth
            />
            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              disabled={saving}
              onClick={handleAddUrl}
            >
              Add URL
            </Button>
          </Stack>
        </CardContent>
      </Card>

      <Grid container spacing={2}>
        {images.map((img, idx) => (
          <Grid key={idx} size={{ xs: 12, sm: 6, md: 4 }}>
            <Card>
              <Box
                component="img"
                src={img.url}
                alt={img.caption || 'Gallery'}
                sx={{ width: '100%', height: 180, objectFit: 'cover' }}
              />
              <CardContent>
                <Typography variant="body2">{img.caption || 'Photo'}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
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
