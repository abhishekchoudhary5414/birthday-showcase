'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Stack,
  Alert,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';

export function CreateWebsiteButton({
  themeId,
  themeName,
}: {
  themeId: string;
  themeName: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(`${themeName} Celebration`);
  const [slug, setSlug] = useState('01');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/websites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ themeId, title, slug: slug.toLowerCase().trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create website');
      setOpen(false);
      router.push(`/admin/customize/${data.website.id}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error creating website');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button
        variant="contained"
        startIcon={<AddIcon />}
        onClick={() => setOpen(true)}
        fullWidth
      >
        Create Website
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Create {themeName} Website</DialogTitle>
        <form onSubmit={handleCreate}>
          <DialogContent>
            <Stack spacing={2}>
              {error && <Alert severity="error">{error}</Alert>}
              <TextField
                label="Website Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                fullWidth
              />
              <TextField
                label="URL Slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                required
                fullWidth
                helperText="Lowercase letters, numbers, and hyphens (e.g. 01 or birthday-2026)"
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setOpen(false)} color="inherit">
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={loading}>
              {loading ? 'Creating...' : 'Create & Customize'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
}
