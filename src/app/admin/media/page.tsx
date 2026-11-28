'use client';

import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid2 as Grid,
  Chip,
  Stack,
  Button,
  TextField,
  Alert,
  CircularProgress,
  Avatar,
  IconButton,
  Skeleton,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import PhotoLibraryIcon from '@mui/icons-material/PhotoLibrary';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { WebsiteModuleShell, WebsiteItem } from '@/components/admin/WebsiteModuleShell';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';

interface MediaItem {
  id: string;
  fileName: string;
  url: string;
  source: string;
  createdAt?: string;
}

async function compressImage(file: File, maxDim = 1600, quality = 0.82): Promise<File> {
  return new Promise((resolve) => {
    if (!file.type.startsWith('image/')) {
      resolve(file);
      return;
    }
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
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
          resolve(
            new File([blob], file.name.replace(/\.[^.]+$/, '.jpg'), {
              type: 'image/jpeg',
            })
          );
        },
        'image/jpeg',
        quality
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

function PhotoUploadsManager({ website }: { website: WebsiteItem }) {
  const isBarbie = /barbie|princess/i.test(website.theme.slug);
  const themeAccent = isBarbie ? '#d81b60' : '#2e7d32';
  const themeSoftBg = isBarbie ? 'rgba(216,27,96,0.06)' : '#f3f7f0';
  const themeSoftBorder = isBarbie ? 'rgba(216,27,96,0.2)' : '#e3eadf';

  const [media, setMedia] = useState<MediaItem[]>([]);
  const [loadingMedia, setLoadingMedia] = useState(true);
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<MediaItem | null>(null);

  const loadMedia = () => {
    setLoadingMedia(true);
    fetch(`/api/photos?websiteId=${website.id}&folder=uploads`)
      .then((r) => r.json())
      .then((data) => setMedia(data.photos || data.media || []))
      .catch(() => setMedia([]))
      .finally(() => setLoadingMedia(false));
  };

  useEffect(() => {
    loadMedia();
  }, [website.id]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploading(true);
    setErrorMsg('');

    try {
      for (let i = 0; i < files.length; i++) {
        const rawFile = files[i];
        setStatusMsg(`Uploading ${i + 1} of ${files.length}: ${rawFile.name}...`);
        const fileToUpload = rawFile.type.startsWith('image/')
          ? await compressImage(rawFile)
          : rawFile;

        const formData = new FormData();
        formData.append('file', fileToUpload);
        formData.append('websiteId', website.id);
        formData.append('folder', 'uploads');
        formData.append('caption', caption.trim() || rawFile.name);

        const res = await fetch('/api/media/upload', { method: 'POST', body: formData });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || `Upload failed for ${rawFile.name}`);

        setMedia((prev) => [
          {
            id: data.media?.id || `${Date.now()}-${i}`,
            fileName: caption.trim() || rawFile.name,
            url: data.url,
            source: data.media?.source || 'GOOGLE_DRIVE',
          },
          ...prev,
        ]);
      }
      setCaption('');
      setStatusMsg(`Successfully uploaded ${files.length} file${files.length > 1 ? 's' : ''} to Google Drive!`);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Upload failed');
      setStatusMsg('');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (item: MediaItem) => {
    setUploading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/media/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ websiteId: website.id, mediaId: item.id, imageUrl: item.url }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Delete failed');
      }
      setMedia((prev) => prev.filter((m) => m.id !== item.id));
      setStatusMsg('Photo deleted successfully.');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <Stack spacing={3}>
      {statusMsg && <Alert severity="success">{statusMsg}</Alert>}
      {errorMsg && <Alert severity="error">{errorMsg}</Alert>}

      {/* Upload Card */}
      <Card sx={{ borderRadius: 3.5, overflow: 'hidden', border: `1px solid ${themeSoftBorder}` }}>
        <Box sx={{ px: 3, py: 2, bgcolor: themeSoftBg, borderBottom: `1px solid ${themeSoftBorder}` }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={1.5}>
            <Box>
              <Typography variant="h6" fontWeight={800}>
                Upload &amp; Compress Photos to Google Drive
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Photos uploaded here are compressed and stored on your Google Drive, and shown on your website&apos;s /uploads page.
              </Typography>
            </Box>
            <Button
              href={`/${website.slug}/uploads`}
              target="_blank"
              variant="outlined"
              size="small"
              endIcon={<OpenInNewIcon fontSize="small" />}
              sx={{ borderRadius: 2, fontWeight: 700, borderColor: themeAccent, color: themeAccent }}
            >
              View /uploads
            </Button>
          </Stack>
        </Box>
        <CardContent sx={{ p: 3 }}>
          <Stack spacing={2.5}>
            <TextField
              label="Photo Caption / Title (optional)"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              fullWidth
              size="small"
            />
            <Button
              component="label"
              variant="contained"
              disabled={uploading}
              startIcon={uploading ? <CircularProgress size={18} /> : <CloudUploadIcon />}
              sx={{ alignSelf: 'flex-start', bgcolor: themeAccent, borderRadius: 2.5, px: 3, py: 1, fontWeight: 700 }}
            >
              {uploading ? 'Uploading...' : 'Choose Photos / Videos to Upload'}
              <input type="file" accept="image/*,video/*" multiple hidden onChange={handleUpload} />
            </Button>
          </Stack>
        </CardContent>
      </Card>

      {/* Uploaded Photos Grid */}
      <Card sx={{ borderRadius: 3.5, border: `1px solid ${themeSoftBorder}` }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={800} mb={2}>
            Uploaded Photos ({media.length})
          </Typography>
          {loadingMedia ? (
            <Grid container spacing={2.5}>
              {[0, 1, 2].map((idx) => (
                <Grid key={idx} size={{ xs: 12, sm: 6, md: 4 }}>
                  <Card variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden' }}>
                    <Skeleton variant="rectangular" height={190} animation="wave" />
                    <CardContent sx={{ p: 2 }}>
                      <Skeleton width="70%" height={22} animation="wave" />
                      <Skeleton width={90} height={24} sx={{ mt: 1, borderRadius: 3 }} animation="wave" />
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          ) : media.length === 0 ? (
            <Box
              sx={{
                py: 5,
                px: 2,
                textAlign: 'center',
                borderRadius: 3,
                bgcolor: themeSoftBg,
                border: `1px dashed ${themeSoftBorder}`,
              }}
            >
              <Avatar sx={{ bgcolor: themeAccent, color: '#fff', width: 52, height: 52, mx: 'auto', mb: 1.5 }}>
                <PhotoLibraryIcon />
              </Avatar>
              <Typography variant="subtitle1" fontWeight={800} gutterBottom>
                No Photos Uploaded Yet
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Upload celebration photos above to store them on Google Drive and showcase them on your /uploads page.
              </Typography>
            </Box>
          ) : (
            <Grid container spacing={2.5}>
              {media.map((item) => (
                <Grid key={item.id} size={{ xs: 12, sm: 6, md: 4 }}>
                  <Card variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden', position: 'relative' }}>
                    {/\.(mp4|webm|mov|m4v)(\?|$)/i.test(item.url) || /\.(mp4|webm|mov|m4v)$/i.test(item.fileName) ? (
                      <Box
                        component="video"
                        src={item.url}
                        controls
                        sx={{ width: '100%', height: 190, objectFit: 'cover', display: 'block', bgcolor: '#000' }}
                      />
                    ) : (
                      <Box
                        component="img"
                        src={item.url}
                        alt={item.fileName}
                        sx={{ width: '100%', height: 190, objectFit: 'cover', display: 'block' }}
                      />
                    )}
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => setConfirmDelete(item)}
                      sx={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        bgcolor: 'rgba(255,255,255,0.9)',
                        '&:hover': { bgcolor: '#ffffff' },
                      }}
                    >
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                    <CardContent sx={{ p: 2 }}>
                      <Typography variant="subtitle2" fontWeight={700} noWrap>
                        {item.fileName}
                      </Typography>
                      <Chip size="small" label={item.source} sx={{ mt: 1, fontWeight: 600 }} />
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirmDelete !== null}
        title="Delete Uploaded Photo"
        message="Are you sure you want to delete this photo? This action cannot be undone."
        confirmLabel="Delete Photo"
        loading={uploading}
        onClose={() => setConfirmDelete(null)}
        onConfirm={async () => {
          if (!confirmDelete) return;
          const target = confirmDelete;
          setConfirmDelete(null);
          await handleDelete(target);
        }}
      />
    </Stack>
  );
}

export default function MediaLibraryPage() {
  return (
    <WebsiteModuleShell
      title="Photo Uploads"
      subtitle="Compress and upload celebration photos to Google Drive for your website's /uploads page."
    >
      {({ website }) => <PhotoUploadsManager website={website} />}
    </WebsiteModuleShell>
  );
}
