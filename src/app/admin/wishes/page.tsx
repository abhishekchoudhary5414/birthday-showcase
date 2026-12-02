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
  Button,
  Skeleton,
} from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import PrintIcon from '@mui/icons-material/Print';
import { WebsiteModuleShell, WebsiteItem } from '@/components/admin/WebsiteModuleShell';

interface WishItem {
  id: string;
  senderName?: string;
  name?: string;
  relation?: string;
  phone?: string;
  likes?: number;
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
  const [loadingWishes, setLoadingWishes] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'APPROVED' | 'HIDDEN'>('ALL');

  useEffect(() => {
    setLoadingWishes(true);
    fetch(`/api/wishes?websiteId=${website.id}`)
      .then((r) => r.json())
      .then((data) => setWishes(data.wishes || []))
      .catch(() => setWishes([]))
      .finally(() => setLoadingWishes(false));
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

  const toggleApproval = async (id: string) => {
    const wish = wishes.find((item) => item.id === id);
    if (!wish) return;
    const nextApproved = wish.isApproved === false;
    const res = await fetch('/api/wishes', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, isApproved: nextApproved }),
    });
    if (!res.ok) return;
    setWishes((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isApproved: nextApproved } : item))
    );
  };

  const handlePrintA4 = () => {
    const win = window.open('', '_blank', 'width=900,height=1100');
    if (!win) return;

    const accent = isBarbie ? '#d81b60' : '#2e7d32';
    const borderCol = isBarbie ? '#d6b36a' : '#8fb382';
    const bgCol = isBarbie ? '#fff5f8' : '#f3f8f2';
    const badge = isBarbie ? '👑' : '🐼';

    const chunks: WishItem[][] = [];
    for (let i = 0; i < filtered.length; i += 6) {
      chunks.push(filtered.slice(i, i + 6));
    }

    const pagesHtml = chunks
      .map(
        (group) => `
        <div class="a4-page">
          <div class="page-header">
            <span>${badge} ${website.title} — Birthday Wishes</span>
          </div>
          <div class="grid">
            ${group
              .map((w) => {
                const sender = w.senderName || w.name || 'Guest';
                const dateStr = w.createdAt ? new Date(w.createdAt).toLocaleDateString() : '';
                return `
                  <div class="card">
                    ${isBarbie ? '<img class="theme-corner" src="/themes/barbie/princess-aurelia.jpg" alt="Princess" />' : '<div class="theme-corner-emoji">🐼</div>'}
                    <div class="card-top">
                      <div class="avatar">${badge}</div>
                      <div>
                        <div class="name">${sender}</div>
                        <div class="meta">${w.relation || 'Guest'}${dateStr ? ` • ${dateStr}` : ''}</div>
                      </div>
                      <div class="likes">❤️ ${w.likes ?? 0}</div>
                    </div>
                    <div class="msg">“${w.message}”</div>
                    <div class="card-footer">
                      <span>${isBarbie ? '✨ Royal Princess Keepsake 🎀' : '🎋 Panda Bamboo Keepsake 🌿'}</span>
                      <span>${isBarbie ? '🌸 💖' : '🍃 🐼'}</span>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
      `
      )
      .join('');

    win.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${website.title} - Birthday Wishes (A4)</title>
          <style>
            @page { size: A4; margin: 12mm; }
            body { font-family: system-ui, -apple-system, sans-serif; margin: 0; color: #1f2937; }
            .a4-page { page-break-after: always; padding: 6mm 0; }
            .a4-page:last-child { page-break-after: auto; }
            .page-header { text-align: center; font-weight: 800; font-size: 16px; color: ${accent}; margin-bottom: 14px; }
            .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
            .card { position: relative; overflow: hidden; background: ${bgCol}; border: 2px solid ${borderCol}; border-radius: 16px; padding: 14px 16px; min-height: 76mm; box-sizing: border-box; display: flex; flex-direction: column; justify-content: space-between; }
            .theme-corner { position: absolute; bottom: 42px; right: 14px; width: 46px; height: 46px; border-radius: 50%; object-fit: cover; border: 2px solid ${borderCol}; opacity: 0.9; }
            .theme-corner-emoji { position: absolute; bottom: 44px; right: 16px; font-size: 28px; opacity: 0.35; }
            .card-top { display: flex; align-items: center; gap: 10px; border-bottom: 1px solid rgba(0,0,0,0.08); padding-bottom: 10px; }
            .avatar { width: 38px; height: 38px; border-radius: 50%; background: #fff; display: flex; align-items: center; justify-content: center; font-size: 18px; border: 1px solid ${borderCol}; }
            .name { font-weight: 800; font-size: 15px; color: ${accent}; }
            .meta { font-size: 11px; color: #6b7280; }
            .likes { margin-left: auto; font-size: 12px; font-weight: 700; color: ${accent}; }
            .msg { font-size: 14px; line-height: 1.6; font-style: italic; color: #374151; margin-top: 14px; flex: 1; }
            .card-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 12px; padding-top: 8px; border-top: 1px dashed ${borderCol}; font-size: 11px; font-weight: 700; color: ${accent}; }
          </style>
        </head>
        <body>${pagesHtml}</body>
      </html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 300);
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
                  {loadingWishes ? <Skeleton width={48} height={40} animation="wave" /> : stat.value}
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
              <Button
                variant="contained"
                size="small"
                startIcon={<PrintIcon />}
                disabled={filtered.length === 0}
                onClick={handlePrintA4}
                sx={{ bgcolor: themeAccent, borderRadius: 2, fontWeight: 700 }}
              >
                Print A4 (6/Page)
              </Button>
            </Stack>
          </Stack>

          {loadingWishes ? (
            <Table>
              <TableBody>
                {[0, 1, 2, 3].map((row) => (
                  <TableRow key={row}>
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((col) => (
                      <TableCell key={col}>
                        <Skeleton variant="text" width={col === 0 ? 24 : '80%'} height={22} animation="wave" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : filtered.length === 0 ? (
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
                  <TableCell>Likes</TableCell>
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
                      <TableCell>❤️ {wish.likes ?? 0}</TableCell>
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
