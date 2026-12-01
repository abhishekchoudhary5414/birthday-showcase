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
  Grid2 as Grid,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import TagRoundedIcon from '@mui/icons-material/TagRounded';
import SaveRoundedIcon from '@mui/icons-material/SaveRounded';
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded';
import LaunchRoundedIcon from '@mui/icons-material/LaunchRounded';
import InstagramIcon from '@mui/icons-material/Instagram';
import { WebsiteModuleShell, WebsiteItem } from '@/components/admin/WebsiteModuleShell';

function normalizeHashtag(value: string) {
  return value
    .trim()
    .replace(/^#+/, '')
    .replace(/[^A-Za-z0-9_]/g, '')
    .slice(0, 100);
}

function HashtagForm({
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
  const content = website.draftContent || {};
  const [hashtag, setHashtag] = useState(normalizeHashtag(String(content.instagramHashtag || content.hashtag || 'birthday')));
  const [postCount, setPostCount] = useState<number | null>(null);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [copied, setCopied] = useState(false);
  const isBarbie = /barbie|princess/i.test(website.theme.slug);
  const accent = isBarbie ? '#C25A91' : '#789B63';
  const dark = isBarbie ? '#5B2148' : '#294B35';

  useEffect(() => {
    setHashtag(normalizeHashtag(String(content.instagramHashtag || content.hashtag || 'birthday')));
  }, [website.id, content.instagramHashtag, content.hashtag]);

  useEffect(() => {
    let active = true;
    setLoadingPosts(true);

    const timer = window.setTimeout(() => {
      fetch(`/api/instagram?hashtag=${encodeURIComponent(hashtag)}&limit=100`)
        .then((res) => res.json())
        .then((data) => {
          if (active) setPostCount(Array.isArray(data.posts) ? data.posts.length : 0);
        })
        .catch(() => {
          if (active) setPostCount(0);
        })
        .finally(() => {
          if (active) setLoadingPosts(false);
        });
    }, 450);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [hashtag, website.id]);

  const copyHashtag = async () => {
    await navigator.clipboard?.writeText(`#${hashtag}`).catch(() => undefined);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <Stack spacing={3}>
      {savedMsg && <Alert severity="success" sx={{ borderRadius: 3 }}>{savedMsg}</Alert>}

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Card sx={{ borderRadius: 4, border: '1px solid', borderColor: 'divider', boxShadow: '0 18px 48px rgba(41,75,53,.08)' }}>
            <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
              <Stack direction="row" spacing={1.5} alignItems="center" mb={2.5}>
                <Box sx={{ width: 44, height: 44, display: 'grid', placeItems: 'center', borderRadius: 3, bgcolor: isBarbie ? '#F8ECF4' : '#EDF3E8', color: accent }}>
                  <TagRoundedIcon />
                </Box>
                <Box>
                  <Typography variant="h6" fontWeight={900}>Instagram Hashtag</Typography>
                  <Typography variant="body2" color="text.secondary">Choose one hashtag for the website gallery.</Typography>
                </Box>
              </Stack>

              <TextField
                fullWidth
                label="Custom hashtag"
                value={hashtag}
                onChange={(event) => setHashtag(normalizeHashtag(event.target.value))}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Typography component="span" fontWeight={900} color="text.primary">#</Typography>
                    </InputAdornment>
                  ),
                }}
                helperText="Example: birthdayjaya — enter only the hashtag name."
                inputProps={{ maxLength: 101 }}
                sx={{ '& .MuiOutlinedInput-root': { height: 58, borderRadius: 3 } }}
              />

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} mt={3}>
                <Button
                  variant="contained"
                  size="large"
                  startIcon={saving ? <CircularProgress size={18} color="inherit" /> : <SaveRoundedIcon />}
                  disabled={saving}
                  onClick={() => saveDraftPatch({ instagramHashtag: `#${hashtag}`, hashtag: `#${hashtag}` })}
                  sx={{ borderRadius: 3, px: 3, bgcolor: accent, '&:hover': { bgcolor: dark } }}
                >
                  {saving ? 'Saving...' : 'Save & Publish Hashtag'}
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<ContentCopyRoundedIcon />}
                  onClick={copyHashtag}
                  sx={{ borderRadius: 3, px: 2.5, color: accent, borderColor: accent }}
                >
                  {copied ? 'Copied!' : 'Copy Hashtag'}
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 5 }}>
          <Card sx={{ height: '100%', borderRadius: 4, color: '#fff', bgcolor: dark, boxShadow: '0 18px 48px rgba(41,75,53,.16)' }}>
            <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography variant="caption" sx={{ opacity: 0.72, fontWeight: 800, letterSpacing: '.12em' }}>LIVE HASHTAG STATUS</Typography>
                  <Typography variant="h4" fontWeight={900} mt={1}>#{hashtag || 'birthday'}</Typography>
                </Box>
                <InstagramIcon sx={{ fontSize: 34, opacity: 0.82 }} />
              </Stack>

              <Stack direction="row" spacing={1} mt={3} flexWrap="wrap" useFlexGap>
                <Chip
                  label={loadingPosts ? 'Checking posts...' : `${postCount ?? 0} matching posts`}
                  sx={{ bgcolor: 'rgba(255,255,255,.14)', color: '#fff', fontWeight: 800 }}
                />
                <Chip label="5 accounts connected" sx={{ bgcolor: 'rgba(255,255,255,.14)', color: '#fff', fontWeight: 800 }} />
              </Stack>

              <Typography variant="body2" sx={{ mt: 3, opacity: 0.78, lineHeight: 1.75 }}>
                Instagram posts published with this hashtag are visible on the website within 24 hours.
              </Typography>
              <Typography variant="caption" sx={{ display: 'block', mt: 1, color: '#fff', opacity: 0.68 }}>
                Top Posts and posts from the last 24 hours can be viewed on the hashtag page.
              </Typography>

              <Button
                href={`/${website.kidSlug || 'birthday'}/${website.slug}/hashtag`}
                target="_blank"
                endIcon={<LaunchRoundedIcon />}
                variant="contained"
                sx={{ mt: 3, borderRadius: 3, bgcolor: '#fff', color: dark, '&:hover': { bgcolor: '#f7f7f7' } }}
              >
                Preview Hashtag Page
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card sx={{ borderRadius: 4, border: '1px solid', borderColor: 'divider' }}>
        <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
          <Typography variant="subtitle1" fontWeight={900} mb={1}>How it works</Typography>
          <Typography variant="body2" color="text.secondary">
            Save a hashtag once. It will automatically appear on the home page, in the Instagram section, and on the dedicated Show More page.
            If one Instagram account is unavailable or exhausted, the system automatically checks the next configured account.
          </Typography>
        </CardContent>
      </Card>
    </Stack>
  );
}

export default function HashtagPage() {
  return (
    <WebsiteModuleShell
      title="Instagram Hashtag"
      subtitle="Create and manage the Instagram hashtag used across your birthday website."
    >
      {(context) => <HashtagForm {...context} />}
    </WebsiteModuleShell>
  );
}
