'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import {
  Box,
  Typography,
  Card,
  CardContent,
  TextField,
  Switch,
  FormControlLabel,
  Button,
  Stack,
  Alert,
  Chip,
  CircularProgress,
  Divider,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import PublishIcon from '@mui/icons-material/Publish';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { AdminShell } from '@/components/admin/AdminShell';
import { getThemeDefinition } from '@/themes/registry';
import { ThemeFieldSchema } from '@/themes/types';

interface WebsiteData {
  id: string;
  title: string;
  slug: string;
  status: 'DRAFT' | 'PUBLISHED';
  draftContent: Record<string, unknown>;
  theme: { slug: string; name: string };
  user: { customerSlug: string };
}

export default function CustomizeWebsitePage({
  params,
}: {
  params: Promise<{ websiteId: string }>;
}) {
  const { websiteId } = use(params);
  const [website, setWebsite] = useState<WebsiteData | null>(null);
  const [formState, setFormState] = useState<Record<string, unknown>>({});
  const [slug, setSlug] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`/api/websites/${websiteId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.website) {
          setWebsite(data.website);
          setFormState(data.website.draftContent || {});
          setSlug(data.website.slug);
        } else {
          setError(data.error || 'Failed to load website');
        }
      })
      .catch(() => setError('Failed to load website'))
      .finally(() => setLoading(false));
  }, [websiteId]);

  const handleFieldChange = (key: string, value: unknown) => {
    setFormState((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveDraft = async () => {
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const res = await fetch(`/api/websites/${websiteId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ draftContent: formState, slug }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save draft');
      setWebsite((prev) => (prev ? { ...prev, slug: data.website.slug } : prev));
      setMessage('Draft saved! Preview your changes before publishing.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const res = await fetch(`/api/websites/${websiteId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'PUBLISH', draftContent: formState }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to publish');
      setWebsite((prev) => (prev ? { ...prev, status: 'PUBLISHED' } : prev));
      setMessage('Website published! Your public URL is now live.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Publish failed');
    } finally {
      setSaving(false);
    }
  };

  const renderField = (field: ThemeFieldSchema) => {
    const val = formState[field.key];
    if (field.type === 'boolean') {
      return (
        <FormControlLabel
          key={field.key}
          control={
            <Switch
              checked={Boolean(val)}
              onChange={(e) => handleFieldChange(field.key, e.target.checked)}
            />
          }
          label={field.label}
        />
      );
    }

    return (
      <TextField
        key={field.key}
        label={field.label}
        type={
          field.type === 'number'
            ? 'number'
            : field.type === 'date'
            ? 'date'
            : field.type === 'time'
            ? 'time'
            : 'text'
        }
        value={val ?? ''}
        onChange={(e) =>
          handleFieldChange(
            field.key,
            field.type === 'number' ? Number(e.target.value) : e.target.value
          )
        }
        multiline={field.type === 'textarea'}
        rows={field.type === 'textarea' ? 3 : undefined}
        required={field.required}
        placeholder={field.placeholder}
        helperText={field.helperText}
        InputLabelProps={
          field.type === 'date' || field.type === 'time' ? { shrink: true } : undefined
        }
        fullWidth
      />
    );
  };

  if (loading) {
    return (
      <AdminShell>
        <Box display="flex" justifyContent="center" py={10}>
          <CircularProgress />
        </Box>
      </AdminShell>
    );
  }

  if (!website) {
    return (
      <AdminShell>
        <Alert severity="error">{error || 'Website not found'}</Alert>
      </AdminShell>
    );
  }

  const themeDef = getThemeDefinition(website.theme.slug);
  const publicPath = `/${website.user.customerSlug}/${website.theme.slug}/${website.slug}`;

  return (
    <AdminShell>
      <Stack spacing={3} maxWidth="900px">
        <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Button component={Link} href="/admin" startIcon={<ArrowBackIcon />}>
              Back
            </Button>
            <Box>
              <Typography variant="h4" fontWeight={800}>
                Customize {website.theme.name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Public URL: {publicPath}
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={1.5} alignItems="center">
            <Chip
              label={website.status}
              color={website.status === 'PUBLISHED' ? 'success' : 'default'}
            />
            <Button
              component={Link}
              href={`/preview/${website.theme.slug}?websiteId=${website.id}`}
              target="_blank"
              variant="outlined"
              startIcon={<VisibilityIcon />}
            >
              Preview Draft
            </Button>
            <Button
              variant="outlined"
              onClick={handleSaveDraft}
              disabled={saving}
              startIcon={<SaveIcon />}
            >
              Save Draft
            </Button>
            <Button
              variant="contained"
              color="primary"
              onClick={handlePublish}
              disabled={saving}
              startIcon={<PublishIcon />}
            >
              Publish
            </Button>
          </Stack>
        </Stack>

        {message && <Alert severity="success">{message}</Alert>}
        {error && <Alert severity="error">{error}</Alert>}

        <Card>
          <CardContent>
            <Typography variant="h6" fontWeight={700} gutterBottom>
              URL Slug Settings
            </Typography>
            <TextField
              label="Website URL Slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              helperText={`Your site will be accessible at ${publicPath}`}
              fullWidth
            />
          </CardContent>
        </Card>

        {themeDef?.sections.map((section) => (
          <Card key={section.id}>
            <CardContent>
              <Typography variant="h6" fontWeight={700}>
                {section.title}
              </Typography>
              {section.description && (
                <Typography variant="body2" color="text.secondary" mb={2}>
                  {section.description}
                </Typography>
              )}
              <Divider sx={{ mb: 2.5 }} />
              <Stack spacing={2.5}>{section.fields.map(renderField)}</Stack>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </AdminShell>
  );
}
