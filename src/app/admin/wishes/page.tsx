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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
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
  relation?: string;
  phone?: string;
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
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Sl No</TableCell>
                  <TableCell>Guest Name</TableCell>
                  <TableCell>Relation</TableCell>
                  <TableCell>Phone</TableCell>
                  <TableCell>Message</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((wish, idx) => {
                  const isApproved = wish.isApproved !== false;
                  const sender = wish.senderName || wish.name || 'Guest';
                  return (
                    <TableRow key={wish.id} hover>
                      <TableCell>{idx + 1}</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>{sender}</TableCell>
                      <TableCell>{wish.relation || '—'}</TableCell>
                      <TableCell>{wish.phone || '—'}</TableCell>
                      <TableCell>{wish.message}</TableCell>
                      <TableCell>
                        {wish.createdAt ? new Date(wish.createdAt).toLocaleDateString() : '—'}
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={isApproved ? 'Approved' : 'Hidden'}
                          color={isApproved ? (isBarbie ? 'secondary' : 'success') : 'default'}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <IconButton
                          size="small"
                          onClick={() => toggleApproval(wish.id)}
                          title={isApproved ? 'Hide Wish' : 'Approve Wish'}
                        >
                          {isApproved ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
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
