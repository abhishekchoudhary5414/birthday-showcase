'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Stack,
  Grid2 as Grid,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Chip,
  Alert,
  IconButton,
} from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import DownloadIcon from '@mui/icons-material/Download';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { WebsiteModuleShell, WebsiteItem } from '@/components/admin/WebsiteModuleShell';

interface GuestRow {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  rsvpStatus: 'PENDING' | 'ATTENDING' | 'DECLINED';
  guestCount: number;
}

function GuestsManager({ website }: { website: WebsiteItem }) {
  const [guests, setGuests] = useState<GuestRow[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const loadGuests = useCallback(() => {
    fetch(`/api/rsvp?websiteId=${website.id}`)
      .then((r) => r.json())
      .then((data) => setGuests(data.guests || []))
      .catch(() => setGuests([]));
  }, [website.id]);

  useEffect(() => {
    loadGuests();
  }, [loadGuests]);

  const handleAddGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setError('');
    if (!name.trim()) return;
    const res = await fetch('/api/rsvp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        websiteId: website.id,
        name: name.trim(),
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
        rsvpStatus: 'PENDING',
      }),
    });
    if (res.ok) {
      setName('');
      setEmail('');
      setPhone('');
      setMsg('Guest added to this website!');
      loadGuests();
    } else {
      setError('Failed to add guest');
    }
  };

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMsg('');
    setError('');
    const text = await file.text();
    const lines = text.split(/\r?\n/).filter((l) => l.trim());
    let imported = 0;

    for (let i = 0; i < lines.length; i++) {
      const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
      if (i === 0 && cols.some((c) => c.toLowerCase() === 'name')) continue;
      // Support Prefix,Name,Phone,Email or Name,Phone,Email
      const hasPrefix = cols.length >= 4;
      const gName = hasPrefix ? `${cols[0]} ${cols[1]}`.trim() : cols[0];
      const gPhone = hasPrefix ? cols[2] : cols[1];
      const gEmail = hasPrefix ? cols[3] : cols[2];
      if (!gName) continue;

      const res = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          websiteId: website.id,
          name: gName,
          phone: gPhone || undefined,
          email: gEmail || undefined,
          rsvpStatus: 'PENDING',
        }),
      });
      if (res.ok) imported++;
    }

    setMsg(`Imported ${imported} guest(s) from CSV!`);
    loadGuests();
  };

  const downloadSampleCsv = () => {
    const csv =
      'Prefix,Name,Phone,Email\nMr.,Rahul Sharma,9876543210,rahul@example.com\nMrs.,Priya Sharma,9876543211,priya@example.com\n';
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample-guests.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Stack spacing={3}>
      {msg && <Alert severity="success">{msg}</Alert>}
      {error && <Alert severity="error">{error}</Alert>}

      {/* Add Guest Manually + CSV Upload */}
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} mb={2}>
                Add Guest Manually
              </Typography>
              <form onSubmit={handleAddGuest}>
                <Stack spacing={2}>
                  <TextField
                    label="Guest Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    fullWidth
                  />
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <TextField
                      label="Phone Number"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      fullWidth
                    />
                    <TextField
                      label="Email Address"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      fullWidth
                    />
                  </Stack>
                  <Button
                    type="submit"
                    variant="contained"
                    startIcon={<PersonAddIcon />}
                    sx={{ alignSelf: 'flex-start' }}
                  >
                    Add Guest
                  </Button>
                </Stack>
              </form>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} mb={1}>
                Bulk CSV Import
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                Upload a CSV with columns: Prefix, Name, Phone, Email
              </Typography>
              <Stack spacing={1.5}>
                <Button
                  component="label"
                  variant="contained"
                  startIcon={<UploadFileIcon />}
                >
                  Upload CSV File
                  <input type="file" accept=".csv" hidden onChange={handleCsvUpload} />
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<DownloadIcon />}
                  onClick={downloadSampleCsv}
                >
                  Download Sample CSV
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Guest List Table */}
      <Card>
        <CardContent>
          <Typography variant="h6" fontWeight={700} mb={2}>
            Guest List ({guests.length})
          </Typography>
          {guests.length === 0 ? (
            <Typography variant="body2" color="text.secondary" textAlign="center" py={4}>
              No guests added yet for this website.
            </Typography>
          ) : (
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Phone</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>RSVP Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {guests.map((g) => (
                  <TableRow key={g.id}>
                    <TableCell>{g.name}</TableCell>
                    <TableCell>{g.phone || '—'}</TableCell>
                    <TableCell>{g.email || '—'}</TableCell>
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
                    <TableCell align="right">
                      {g.phone && (
                        <IconButton
                          size="small"
                          color="success"
                          href={`https://wa.me/${g.phone.replace(/\D/g, '')}?text=${encodeURIComponent(
                            `Hi ${g.name}, you're invited to ${website.title}!`
                          )}`}
                          target="_blank"
                          title="Send WhatsApp Message"
                        >
                          <WhatsAppIcon fontSize="small" />
                        </IconButton>
                      )}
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

export default function GuestsPage() {
  return (
    <WebsiteModuleShell
      title="Guest List"
      subtitle="Manage guests, bulk CSV imports, and WhatsApp invitations per website."
    >
      {({ website }) => <GuestsManager website={website} />}
    </WebsiteModuleShell>
  );
}
