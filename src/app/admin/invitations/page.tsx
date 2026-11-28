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
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import { WebsiteModuleShell, WebsiteItem } from '@/components/admin/WebsiteModuleShell';

interface GuestRow {
  id: string;
  name: string;
  email: string | null;
  rsvpStatus: string;
}

function InvitationsManager({ website }: { website: WebsiteItem }) {
  const [guests, setGuests] = useState<GuestRow[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [subject, setSubject] = useState(`You're Invited to ${website.title}!`);
  const [message, setMessage] = useState('Join us for food, games, and unforgettable memories!');
  const [sending, setSending] = useState(false);
  const [sentMsg, setSentMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetch(`/api/rsvp?websiteId=${website.id}`)
      .then((r) => r.json())
      .then((data) => {
        const list: GuestRow[] = data.guests || [];
        setGuests(list);
        setSelectedIds(list.filter((g) => g.email).map((g) => g.id));
      })
      .catch(() => setGuests([]));
  }, [website.id]);

  const toggleAll = (checked: boolean) => {
    setSelectedIds(checked ? guests.filter((g) => g.email).map((g) => g.id) : []);
  };

  const toggleOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <Stack spacing={3}>
      {sentMsg && <Alert severity="success">{sentMsg}</Alert>}
      {errorMsg && <Alert severity="error">{errorMsg}</Alert>}

      <Card>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={700} mb={2}>
            Guests for {website.title} ({guests.length})
          </Typography>
          {guests.length === 0 ? (
            <Typography variant="body2" color="text.secondary" py={2}>
              No guests found for this website. Add guests in Guest List first.
            </Typography>
          ) : (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={
                        guests.some((g) => g.email) &&
                        selectedIds.length === guests.filter((g) => g.email).length
                      }
                      onChange={(e) => toggleAll(e.target.checked)}
                    />
                  </TableCell>
                  <TableCell>Guest Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {guests.map((g) => (
                  <TableRow key={g.id}>
                    <TableCell padding="checkbox">
                      <Checkbox
                        disabled={!g.email}
                        checked={selectedIds.includes(g.id)}
                        onChange={() => toggleOne(g.id)}
                      />
                    </TableCell>
                    <TableCell>{g.name}</TableCell>
                    <TableCell>{g.email || 'No email'}</TableCell>
                    <TableCell>
                      <Chip size="small" label={g.rsvpStatus} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={700} mb={2}>
            Compose Invitation Email
          </Typography>
          <Stack spacing={2.5} maxWidth="md">
            <TextField
              label="Email Subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              fullWidth
            />
            <TextField
              label="Invitation Message"
              multiline
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              fullWidth
            />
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
              sx={{ alignSelf: 'flex-start' }}
            >
              {sending ? 'Sending...' : `Send Invitations (${selectedIds.length})`}
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}

export default function InvitationsPage() {
  return (
    <WebsiteModuleShell
      title="Email Invitations"
      subtitle="Select guests for your active website and send personalized invitations."
    >
      {({ website }) => <InvitationsManager website={website} />}
    </WebsiteModuleShell>
  );
}
