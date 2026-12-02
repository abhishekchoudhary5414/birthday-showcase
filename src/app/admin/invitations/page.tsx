'use client';

import React, { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  TextField,
  Button,
  Stack,
  Alert,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Checkbox,
  Chip,
  Box,
  Avatar,
  InputAdornment,
  Grid2 as Grid,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import SearchIcon from '@mui/icons-material/Search';
import RefreshIcon from '@mui/icons-material/Refresh';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import EditIcon from '@mui/icons-material/Edit';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import { WebsiteModuleShell, WebsiteItem } from '@/components/admin/WebsiteModuleShell';

interface GuestRow {
  id: string;
  name: string;
  email: string | null;
  rsvpStatus: string;
}

function InvitationsManager({ website }: { website: WebsiteItem }) {
  const isBarbie = /barbie|princess/i.test(website.theme.slug);
  const themeAccent = isBarbie ? '#d81b60' : '#2e7d32';
  const themeDark = isBarbie ? '#ad1457' : '#1b5e20';
  const themeSoftBg = isBarbie ? 'rgba(216,27,96,0.06)' : 'rgba(46,125,50,0.06)';
  const themeSoftBorder = isBarbie ? 'rgba(216,27,96,0.2)' : 'rgba(46,125,50,0.2)';
  const d = (website.draftContent || {}) as Record<string, unknown>;
  const [guests, setGuests] = useState<GuestRow[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [subject, setSubject] = useState(`You're Invited to ${website.title}!`);
  const [birthdayPerson, setBirthdayPerson] = useState(String(d.childName || 'Birthday Star'));
  const [hostName, setHostName] = useState(
    `${String(d.childName || 'Birthday Star')} Family`
  );
  const [eventDate, setEventDate] = useState(String(d.eventDate || 'Saturday, December 12, 2026'));
  const [eventTiming, setEventTiming] = useState(String(d.eventTime || '5:00 PM'));
  const [venue, setVenue] = useState(String(d.venueName || 'Celebration Venue'));
  const [message, setMessage] = useState(
    'We would love to invite you to celebrate this magical milestone with us! Join us for a joyful day filled with laughter, delicious treats, games, and warm family moments.'
  );
  const [sending, setSending] = useState(false);
  const [sentMsg, setSentMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'ATTENDING'>('ALL');
  const [connectedEmail, setConnectedEmail] = useState('');

  const loadGuests = () => {
    fetch(`/api/rsvp?websiteId=${website.id}`)
      .then((r) => r.json())
      .then((data) => {
        const list: GuestRow[] = data.guests || [];
        setGuests(list);
        setSelectedIds(list.filter((g) => g.email).map((g) => g.id));
      })
      .catch(() => setGuests([]));
  };

  useEffect(() => {
    loadGuests();
    fetch('/api/integrations/status')
      .then((r) => r.json())
      .then((data) => {
        const gmail = (data.integrations || []).find((item: { provider: string; isConnected?: boolean }) => item.provider === 'GMAIL' && item.isConnected);
        setConnectedEmail(gmail?.accountEmail || '');
      })
      .catch(() => setConnectedEmail(''));
  }, [website.id]);

  const filteredGuests = guests.filter((g) => {
    const matchesSearch =
      !searchQuery.trim() ||
      g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (g.email || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || g.rsvpStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const toggleAll = (checked: boolean) => {
    setSelectedIds(checked ? filteredGuests.filter((g) => g.email).map((g) => g.id) : []);
  };

  const toggleOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const attendingCount = guests.filter((g) => g.rsvpStatus === 'ATTENDING').length;
  const pendingCount = guests.filter((g) => g.rsvpStatus === 'PENDING').length;

  return (
    <Stack spacing={3}>
      {sentMsg && <Alert severity="success">{sentMsg}</Alert>}
      {errorMsg && <Alert severity="error">{errorMsg}</Alert>}

      {/* Stats Cards */}
      <Grid container spacing={2.5}>
        {[
          { label: 'Total Guests', value: guests.length, color: themeAccent },
          { label: 'Guests with Email', value: guests.filter((g) => g.email).length, color: '#0288d1' },
          { label: 'Attending Guests', value: attendingCount, color: '#2e7d32' },
          { label: 'Pending Invitations', value: pendingCount, color: '#ed6c02' },
        ].map((stat) => (
          <Grid key={stat.label} size={{ xs: 12, sm: 6, md: 3 }}>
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

      {/* Template Details + Live Invitation Card Mockup */}
      <Grid container spacing={3} alignItems="stretch">
        <Grid size={{ xs: 12, lg: 6 }}>
          <Card sx={{ borderRadius: 3, height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2.5}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <EditIcon fontSize="small" color="primary" />
                  <Typography variant="h6" fontWeight={800}>
                    Custom Template Details
                  </Typography>
                </Stack>
                <Chip
                  size="small"
                  label={isBarbie ? 'Princess Theme Aligned' : 'Panda Theme Aligned'}
                  color={isBarbie ? 'secondary' : 'success'}
                  variant="outlined"
                  sx={{ fontWeight: 700 }}
                />
              </Stack>

              <Stack spacing={2}>
                <TextField
                  label="Email Subject Line"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  fullWidth
                  size="small"
                />
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      label="Birthday Person"
                      value={birthdayPerson}
                      onChange={(e) => setBirthdayPerson(e.target.value)}
                      fullWidth
                      size="small"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      label="Host / Family Name"
                      value={hostName}
                      onChange={(e) => setHostName(e.target.value)}
                      fullWidth
                      size="small"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      label="Date & Day"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      fullWidth
                      size="small"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      label="Event Timing"
                      value={eventTiming}
                      onChange={(e) => setEventTiming(e.target.value)}
                      fullWidth
                      size="small"
                    />
                  </Grid>
                </Grid>
                <TextField
                  label="Location / Venue"
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  fullWidth
                  size="small"
                />
                <TextField
                  label="Custom Celebration Message"
                  multiline
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  fullWidth
                />
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 6 }}>
          <Card sx={{ borderRadius: 3, height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2.5}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <AutoAwesomeIcon fontSize="small" color="primary" />
                  <Typography variant="h6" fontWeight={800}>
                    Live Invitation Card Mockup
                  </Typography>
                </Stack>
                <Chip
                  size="small"
                  label="Mobile Responsive"
                  color={isBarbie ? 'secondary' : 'success'}
                  variant="outlined"
                  sx={{ fontWeight: 700 }}
                />
              </Stack>

              <Box sx={{ p: 2.5, borderRadius: 3, border: `1px solid ${themeSoftBorder}`, bgcolor: '#fcfdfc' }}>
                <Stack direction="row" spacing={1.5} alignItems="center" mb={2}>
                  <Avatar sx={{ bgcolor: themeAccent, width: 36, height: 36, fontSize: 15, fontWeight: 800 }}>
                    {hostName.charAt(0).toUpperCase() || 'B'}
                  </Avatar>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="subtitle2" fontWeight={800} noWrap>
                      {hostName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" display="block" noWrap>
                      via {connectedEmail || 'host Gmail'} • {subject}
                    </Typography>
                  </Box>
                </Stack>

                <Box sx={{ p: 2.5, borderRadius: 2.5, bgcolor: '#ffffff', border: '1px solid #e5e7eb' }}>
                  <Typography variant="subtitle1" fontWeight={800} sx={{ color: themeDark, pb: 1, borderBottom: `2px solid ${themeAccent}`, mb: 1.5 }}>
                    {birthdayPerson}&apos;s Birthday Celebration
                  </Typography>
                  <Typography variant="body2" fontWeight={600} mb={1}>
                    Hello <strong>[Guest Name]</strong>,
                  </Typography>
                  <Typography variant="body2" color="text.secondary" mb={2} sx={{ lineHeight: 1.6 }}>
                    {message}
                  </Typography>
                  <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: themeSoftBg, border: `1px solid ${themeSoftBorder}`, mb: 2 }}>
                    <Typography variant="caption" display="block" fontWeight={700} color={themeDark}>
                      📅 Date: {eventDate}
                    </Typography>
                    <Typography variant="caption" display="block" fontWeight={700} color={themeDark} mt={0.4}>
                      ⏰ Time: {eventTiming}
                    </Typography>
                    <Typography variant="caption" display="block" fontWeight={700} color={themeDark} mt={0.4}>
                      📍 Venue: {venue}
                    </Typography>
                  </Box>
                  <Box textAlign="center">
                    <Button variant="contained" size="small" sx={{ bgcolor: themeAccent, borderRadius: 2, fontWeight: 700, px: 3 }}>
                      Open Birthday Website →
                    </Button>
                  </Box>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Select Guests & Send */}
      <Card sx={{ borderRadius: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            spacing={2}
            mb={2}
          >
            <Typography variant="h6" fontWeight={800}>
              Select Guests ({filteredGuests.length})
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
              <TextField
                size="small"
                placeholder="Search guest or email..."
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
              {(['ALL', 'PENDING', 'ATTENDING'] as const).map((st) => (
                <Chip
                  key={st}
                  size="small"
                  label={st === 'ALL' ? 'All' : st === 'PENDING' ? 'Pending' : 'Attending'}
                  color={statusFilter === st ? 'primary' : 'default'}
                  variant={statusFilter === st ? 'filled' : 'outlined'}
                  onClick={() => setStatusFilter(st)}
                  sx={{ fontWeight: 600 }}
                />
              ))}
              <Button
                variant="contained"
                startIcon={<SendIcon />}
                disabled={selectedIds.length === 0 || sending}
                onClick={async () => {
                  setSending(true);
                  setSentMsg('');
                  setErrorMsg('');
                  try {
                    const res = await fetch('/api/invitations/send', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        websiteId: website.id,
                        guestIds: selectedIds,
                        subject,
                        message,
                      }),
                    });
                    const data = await res.json();
                    if (!res.ok) throw new Error(data.error || 'Failed to send');
                    setSentMsg(`Successfully sent ${data.sentCount} invitation email(s)!`);
                  } catch (err: unknown) {
                    setErrorMsg(err instanceof Error ? err.message : 'Failed to send');
                  } finally {
                    setSending(false);
                  }
                }}
                sx={{ bgcolor: themeAccent, borderRadius: 2, fontWeight: 700, px: 2.5 }}
              >
                {sending ? 'Sending...' : `Send Invitations (${selectedIds.length})`}
              </Button>
            </Stack>
          </Stack>

          {filteredGuests.length === 0 ? (
            <Typography variant="body2" color="text.secondary" py={2}>
              No matching guests found.
            </Typography>
          ) : (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={
                        filteredGuests.some((g) => g.email) &&
                        filteredGuests.filter((g) => g.email).every((g) => selectedIds.includes(g.id))
                      }
                      onChange={(e) => toggleAll(e.target.checked)}
                    />
                  </TableCell>
                  <TableCell>Sl No</TableCell>
                  <TableCell>Guest Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredGuests.map((g, idx) => (
                  <TableRow key={g.id} hover>
                    <TableCell padding="checkbox">
                      <Checkbox
                        disabled={!g.email}
                        checked={selectedIds.includes(g.id)}
                        onChange={() => toggleOne(g.id)}
                      />
                    </TableCell>
                    <TableCell>{idx + 1}</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>{g.name}</TableCell>
                    <TableCell>{g.email || 'No email'}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={g.rsvpStatus}
                        color={
                          g.rsvpStatus === 'ATTENDING'
                            ? 'success'
                            : g.rsvpStatus === 'DECLINED'
                            ? 'error'
                            : 'default'
                        }
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </Stack>
  );
}

export default function InvitationsPage() {
  return (
    <WebsiteModuleShell
      title="Email Invitations"
      subtitle="Send customized celebration cards directly from your connected host Gmail account."
    >
      {({ website }) => <InvitationsManager website={website} />}
    </WebsiteModuleShell>
  );
}
