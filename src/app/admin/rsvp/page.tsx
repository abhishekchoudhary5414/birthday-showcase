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
} from '@mui/material';
import { WebsiteModuleShell, WebsiteItem } from '@/components/admin/WebsiteModuleShell';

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

  useEffect(() => {
    fetch(`/api/rsvp?websiteId=${website.id}`)
      .then((r) => r.json())
      .then((data) => setGuests(data.guests || []))
      .catch(() => setGuests([]));
  }, [website.id]);

  const confirmed = guests.filter((g) => g.rsvpStatus === 'ATTENDING').length;
  const pending = guests.filter((g) => g.rsvpStatus === 'PENDING').length;
  const declined = guests.filter((g) => g.rsvpStatus === 'DECLINED').length;

  return (
    <Stack spacing={3}>
      <Grid container spacing={3}>
        {[
          { label: 'Total Invitations', value: guests.length },
          { label: 'Confirmed', value: confirmed },
          { label: 'Pending', value: pending },
          { label: 'Declined', value: declined },
        ].map((s) => (
          <Grid key={s.label} size={{ xs: 6, md: 3 }}>
            <Card>
              <CardContent>
                <Typography variant="body2" color="text.secondary">
                  {s.label}
                </Typography>
                <Typography variant="h4" fontWeight={800} mt={0.5}>
                  {s.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card>
        <CardContent>
          {guests.length === 0 ? (
            <Typography variant="body1" color="text.secondary" textAlign="center" py={4}>
              No RSVP responses yet for this website.
            </Typography>
          ) : (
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
                {guests.map((g) => (
                  <TableRow key={g.id}>
                    <TableCell>{g.name}</TableCell>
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
