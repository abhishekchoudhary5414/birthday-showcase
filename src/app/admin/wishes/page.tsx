'use client';

import React, { useEffect, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Stack,
  Grid2 as Grid,
  Chip,
  Avatar,
  TextField,
  InputAdornment,
  IconButton,
} from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import { WebsiteModuleShell, WebsiteItem } from '@/components/admin/WebsiteModuleShell';

interface WishItem {
  id: string;
  senderName?: string;
  name?: string;
  message: string;
  isApproved?: boolean;
  createdAt?: string;
}

function WishesManager({ website }: { website: WebsiteItem }) {
  const isBarbie = /barbie|princess/i.test(website.theme.slug);
  const themeAccent = isBarbie ? '#d81b60' : '#2e7d32';
  const themeSoftBg = isBarbie ? 'rgba(216,27,96,0.08)' : 'rgba(46,125,50,0.08)';
  const themeSoftBorder = isBarbie ? 'rgba(216,27,96,0.2)' : 'rgba(46,125,50,0.2)';

  const [wishes, setWishes] = useState<WishItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'APPROVED' | 'HIDDEN'>('ALL');

  useEffect(() => {
    fetch(`/api/wishes?websiteId=${website.id}`)
      .then((r) => r.json())
      .then((data) => setWishes(data.wishes || []))
      .catch(() => setWishes([]));
  }, [website.id]);

  const approvedCount = wishes.filter((w) => w.isApproved !== false).length;
  const hiddenCount = wishes.filter((w) => w.isApproved === false).length;

  const filtered = wishes.filter((w) => {
    const sender = (w.senderName || w.name || '').toLowerCase();
    const msg = (w.message || '').toLowerCase();
    const matchesSearch =
      !searchQuery.trim() ||
      sender.includes(searchQuery.toLowerCase()) ||
      msg.includes(searchQuery.toLowerCase());
    const isApproved = w.isApproved !== false;
    const matchesStatus =
      filterStatus === 'ALL' ||
      (filterStatus === 'APPROVED' && isApproved) ||
      (filterStatus === 'HIDDEN' && !isApproved);
    return matchesSearch && matchesStatus;
  });

  const toggleApproval = (id: string) => {
    setWishes((prev) =>
      prev.map((w) => (w.id === id ? { ...w, isApproved: w.isApproved === false } : w))
    );
  };

  return (
    <Stack spacing={3}>
      {/* Stats Cards */}
      <Grid container spacing={2.5}>
        {[
          { label: 'Total Wishes', value: wishes.length, color: themeAccent },
          { label: 'Approved & Visible', value: approvedCount, color: '#2e7d32' },
          { label: 'Hidden Wishes', value: hiddenCount, color: '#ed6c02' },
        ].map((stat) => (
          <Grid key={stat.label} size={{ xs: 12, sm: 4 }}>
            <Card sx={{ borderRadius: 3, border: `1px solid ${themeSoftBorder}` }}>
              <CardContent sx={{ p: 2.5 }}>
                <Typography variant="caption" color="text.secondary" fontWeight={700}>
                  {stat.label}
                </Typography>
                <Typography variant="h4" fontWeight={800} mt={0.5} sx={{ color: stat.color }}>
                  {stat.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Wishes List / Moderation */}
      <Card sx={{ borderRadius: 3, border: `1px solid ${themeSoftBorder}` }}>
        <CardContent sx={{ p: 3 }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            spacing={2}
            mb={3}
          >
            <Typography variant="h6" fontWeight={800}>
              Guest Wishes ({filtered.length})
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
              <TextField
                size="small"
                placeholder="Search wishes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
                sx={{ minWidth: 220 }}
              />
              {(['ALL', 'APPROVED', 'HIDDEN'] as const).map((st) => (
                <Chip
                  key={st}
                  size="small"
                  label={st === 'ALL' ? 'All' : st === 'APPROVED' ? 'Approved' : 'Hidden'}
                  color={filterStatus === st ? (isBarbie ? 'secondary' : 'success') : 'default'}
                  variant={filterStatus === st ? 'filled' : 'outlined'}
                  onClick={() => setFilterStatus(st)}
                  sx={{ fontWeight: 600 }}
                />
              ))}
            </Stack>
          </Stack>

          {filtered.length === 0 ? (
            <Box
              sx={{
                py: 6,
                px: 2,
                textAlign: 'center',
                borderRadius: 3,
                bgcolor: themeSoftBg,
                border: `1px dashed ${themeSoftBorder}`,
              }}
            >
              <Avatar
                sx={{
                  bgcolor: themeAccent,
                  color: '#ffffff',
                  width: 56,
                  height: 56,
                  mx: 'auto',
                  mb: 2,
                }}
              >
                <FavoriteIcon />
              </Avatar>
              <Typography variant="h6" fontWeight={800} gutterBottom>
                No Birthday Wishes Yet
              </Typography>
              <Typography variant="body2" color="text.secondary" maxWidth={440} mx="auto">
                Heartfelt birthday wishes submitted by guests on your published{' '}
                <strong>{website.title}</strong> website will appear here for moderation.
              </Typography>
            </Box>
          ) : (
            <Grid container spacing={2.5}>
              {filtered.map((wish) => {
                const isApproved = wish.isApproved !== false;
                const sender = wish.senderName || wish.name || 'Guest';
                return (
                  <Grid key={wish.id} size={{ xs: 12, md: 6 }}>
                    <Card
                      variant="outlined"
                      sx={{
                        borderRadius: 3,
                        height: '100%',
                        borderColor: isApproved ? themeSoftBorder : 'rgba(0,0,0,0.12)',
                        opacity: isApproved ? 1 : 0.72,
                      }}
                    >
                      <CardContent sx={{ p: 2.5 }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.5}>
                          <Stack direction="row" spacing={1.5} alignItems="center">
                            <Avatar sx={{ bgcolor: themeAccent, width: 34, height: 34, fontSize: 14, fontWeight: 800 }}>
                              {sender.charAt(0).toUpperCase()}
                            </Avatar>
                            <Box>
                              <Typography variant="subtitle2" fontWeight={800}>
                                {sender}
                              </Typography>
                              {wish.createdAt && (
                                <Typography variant="caption" color="text.secondary">
                                  {new Date(wish.createdAt).toLocaleDateString()}
                                </Typography>
                              )}
                            </Box>
                          </Stack>
                          <Stack direction="row" spacing={0.5} alignItems="center">
                            <Chip
                              size="small"
                              label={isApproved ? 'Approved' : 'Hidden'}
                              color={isApproved ? 'success' : 'default'}
                            />
                            <IconButton
                              size="small"
                              onClick={() => toggleApproval(wish.id)}
                              title={isApproved ? 'Hide Wish' : 'Approve Wish'}
                            >
                              {isApproved ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                            </IconButton>
                          </Stack>
                        </Stack>
                        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                          &ldquo;{wish.message}&rdquo;
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
          )}
        </CardContent>
      </Card>
    </Stack>
  );
}

export default function WishesPage() {
  return (
    <WebsiteModuleShell
      title="Birthday Wishes"
      subtitle="Approve, hide, or export heartfelt birthday wishes submitted by guests."
    >
      {({ website }) => <WishesManager website={website} />}
    </WebsiteModuleShell>
  );
}
