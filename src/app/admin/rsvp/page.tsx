'use client';

import React, { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Grid2 as Grid,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Chip,
  Avatar,
  Box,
  Tabs,
  Tab,
  Skeleton,
} from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import CancelIcon from '@mui/icons-material/Cancel';
import { WebsiteModuleShell, WebsiteItem } from '@/components/admin/WebsiteModuleShell';
import { DataTableControls, TableSearchExportBar } from '@/components/admin/DataTableControls';

interface GuestRow {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  rsvpStatus: 'PENDING' | 'ATTENDING' | 'DECLINED';
  guestCount: number;
  dietPreference: string | null;
  message: string | null;
  createdAt: string;
}

function RsvpList({ website }: { website: WebsiteItem }) {
  const [guests, setGuests] = useState<GuestRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ATTENDING' | 'PENDING' | 'DECLINED'>('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/rsvp?websiteId=${website.id}`)
      .then((r) => r.json())
      .then((data) => setGuests(data.guests || []))
      .catch(() => setGuests([]))
      .finally(() => setLoading(false));
  }, [website.id]);

  const confirmed = guests.filter((g) => g.rsvpStatus === 'ATTENDING').length;
  const pending = guests.filter((g) => g.rsvpStatus === 'PENDING').length;
  const declined = guests.filter((g) => g.rsvpStatus === 'DECLINED').length;
  const totalAttendees = guests
    .filter((g) => g.rsvpStatus === 'ATTENDING')
    .reduce((sum, g) => sum + (g.guestCount || 1), 0);

  const filteredGuests = guests.filter((g) => {
    const matchesStatus = statusFilter === 'ALL' || g.rsvpStatus === statusFilter;
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      g.name.toLowerCase().includes(q) ||
      (g.phone || '').toLowerCase().includes(q) ||
      (g.email || '').toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const pagedGuests =
    pageSize === -1
      ? filteredGuests
      : filteredGuests.slice((page - 1) * pageSize, page * pageSize);

  const stats = [
    { label: 'Total Invitations', value: guests.length, icon: <PeopleIcon />, color: 'primary.main' },
    { label: `Confirmed (${totalAttendees} Guests)`, value: confirmed, icon: <CheckCircleIcon />, color: 'success.main' },
    { label: 'Pending', value: pending, icon: <HourglassEmptyIcon />, color: 'warning.main' },
    { label: 'Declined', value: declined, icon: <CancelIcon />, color: 'error.main' },
  ];

  return (
    <Stack spacing={3}>
      <Grid container spacing={3}>
        {stats.map((s) => (
          <Grid key={s.label} size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography variant="body2" color="text.secondary" fontWeight={600}>
                      {s.label}
                    </Typography>
                    <Typography variant="h4" fontWeight={800} mt={0.5}>
                      {s.value}
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: s.color, width: 44, height: 44 }}>
                    {s.icon}
                  </Avatar>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card>
        <CardContent>
          <Tabs
            value={statusFilter}
            onChange={(_, val) => {
              setStatusFilter(val);
              setPage(1);
            }}
            sx={{ mb: 2, borderBottom: '1px solid var(--border)' }}
          >
            <Tab value="ALL" label={`All (${guests.length})`} />
            <Tab value="ATTENDING" label={`Confirmed (${confirmed})`} />
            <Tab value="PENDING" label={`Pending (${pending})`} />
            <Tab value="DECLINED" label={`Declined (${declined})`} />
          </Tabs>

          <TableSearchExportBar
            search={search}
            onSearchChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            exportFileName={`${website.slug}-rsvp-list`}
            exportHeaders={['Name', 'Email', 'Phone', 'Status', 'Attendees', 'Diet Preference', 'Message']}
            exportRows={filteredGuests.map((g) => [
              g.name,
              g.email || '',
              g.phone || '',
              g.rsvpStatus,
              g.guestCount,
              g.dietPreference || '',
              g.message || '',
            ])}
          />

          {loading ? (
            <Stack spacing={1.5} py={2}>
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} variant="rounded" height={44} animation="wave" />
              ))}
            </Stack>
          ) : filteredGuests.length === 0 ? (
            <Typography variant="body1" color="text.secondary" textAlign="center" py={4}>
              No RSVP responses match your filter.
            </Typography>
          ) : (
            <Box sx={{ overflowX: 'auto' }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Guest Name</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Phone</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Attendees</TableCell>
                    <TableCell>Diet Preference</TableCell>
                    <TableCell>Message</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pagedGuests.map((g) => (
                    <TableRow key={g.id} hover>
                      <TableCell sx={{ fontWeight: 600 }}>{g.name}</TableCell>
                      <TableCell>{g.email || '—'}</TableCell>
                      <TableCell>{g.phone || '—'}</TableCell>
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
                      <TableCell>{g.guestCount}</TableCell>
                      <TableCell>{g.dietPreference || '—'}</TableCell>
                      <TableCell>{g.message || '—'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          )}

          {filteredGuests.length > 0 && (
            <DataTableControls
              totalItems={filteredGuests.length}
              page={page}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
            />
          )}
        </CardContent>
      </Card>
    </Stack>
  );
}

export default function RsvpManagementPage() {
  return (
    <WebsiteModuleShell
      title="RSVP Management"
      subtitle="Track confirmed, pending, and declined guest responses for your celebration."
    >
      {({ website }) => <RsvpList website={website} />}
    </WebsiteModuleShell>
  );
}
