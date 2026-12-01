'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Box,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack,
  Chip,
  Button,
  Alert,
  Skeleton,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import LaunchIcon from '@mui/icons-material/Launch';
import { AdminShell, useInsideAdminShell } from './AdminShell';

export interface WebsiteItem {
  id: string;
  title: string;
  slug: string;
  status: 'DRAFT' | 'PUBLISHED';
  draftContent: Record<string, unknown>;
  kidSlug?: string | null;
  theme: { id: string; slug: string; name: string };
}

interface Props {
  title: string;
  subtitle: string;
  children: (ctx: {
    website: WebsiteItem;
    saveDraftPatch: (patch: Record<string, unknown>) => Promise<void>;
    saving: boolean;
    savedMsg: string;
  }) => React.ReactNode;
}

export function WebsiteModuleShell({ title, subtitle, children }: Props) {
  const [websites, setWebsites] = useState<WebsiteItem[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    fetch('/api/websites')
      .then((r) => r.json())
      .then((data) => {
        const list: WebsiteItem[] = data.websites || [];
        setWebsites(list);
        const match = document.cookie.match(/(?:^|; )bday_selected_website=([^;]+)/);
        const cookieId = match ? decodeURIComponent(match[1]) : '';
        const found = list.find((w) => w.id === cookieId);
        if (found) setSelectedId(found.id);
        else if (list.length > 0) setSelectedId(list[0].id);
      })
      .finally(() => setLoading(false));
  }, []);

  const selected = websites.find((w) => w.id === selectedId) || null;

  const saveDraftPatch = async (patch: Record<string, unknown>) => {
    if (!selected) return;
    setSaving(true);
    setSavedMsg('');
    const merged = { ...(selected.draftContent || {}), ...patch };
    const res = await fetch(`/api/websites/${selected.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ draftContent: merged }),
    });
    if (res.ok) {
      setWebsites((prev) =>
        prev.map((w) => (w.id === selected.id ? { ...w, draftContent: merged } : w))
      );
      setSavedMsg('Changes saved and published live!');
    }
    setSaving(false);
  };

  const insideShell = useInsideAdminShell();

  const content = (
      <Stack spacing={3}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', md: 'center' }}
          spacing={2}
        >
          <Box>
            <Typography variant="h4" fontWeight={800}>
              {title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {subtitle}
            </Typography>
          </Box>

          {selected && (
            <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
              <Chip
                size="small"
                label={selected.status}
                color={selected.status === 'PUBLISHED' ? 'success' : 'default'}
              />
              <Button
                component={Link}
                href={`/preview/${selected.theme.slug}?websiteId=${selected.id}`}
                target="_blank"
                variant="outlined"
                size="small"
                startIcon={<VisibilityIcon />}
              >
                Preview
              </Button>
            </Stack>
          )}
        </Stack>

        {loading ? (
          <Stack spacing={2}>
            <Skeleton variant="rounded" height={90} />
            <Skeleton variant="rounded" height={240} />
          </Stack>
        ) : !selected ? (
          <Alert severity="info">
            You haven&apos;t created a birthday website yet. Go to{' '}
            <Link href="/admin">Overview</Link> and click Create Website on your purchased theme.
          </Alert>
        ) : (
          children({ website: selected, saveDraftPatch, saving, savedMsg })
        )}
      </Stack>
  );

  if (insideShell) return content;
  return <AdminShell themeSlug={selected?.theme.slug}>{content}</AdminShell>;
}
