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
  Skeleton,
} from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import DownloadIcon from '@mui/icons-material/Download';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import { WebsiteModuleShell, WebsiteItem } from '@/components/admin/WebsiteModuleShell';
import { PandaECardModal } from '@/components/admin/PandaECardModal';
import { PrincessECardModal } from '@/components/admin/PrincessECardModal';
import { DataTableControls, TableSearchExportBar } from '@/components/admin/DataTableControls';
import CardMembershipIcon from '@mui/icons-material/CardMembership';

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
  const [ecardGuest, setEcardGuest] = useState<{ name: string; mode: 'invite' | 'thankyou' } | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const filteredGuests = guests.filter((g) => {
    const q = search.toLowerCase();
    return (
      !q ||
      g.name.toLowerCase().includes(q) ||
      (g.phone || '').toLowerCase().includes(q) ||
      (g.email || '').toLowerCase().includes(q)
    );
  });
  const pagedGuests =
    pageSize === -1
      ? filteredGuests
      : filteredGuests.slice((page - 1) * pageSize, page * pageSize);
  const [isLoadingGuests, setIsLoadingGuests] = useState(true);

  const loadGuests = useCallback(async () => {
    setIsLoadingGuests(true);
    try {
      const response = await fetch(`/api/rsvp?websiteId=${website.id}`, { cache: 'no-store' });
      const data = await response.json();
      setGuests(response.ok ? data.guests || [] : []);
    } catch {
      setGuests([]);
    } finally {
      setIsLoadingGuests(false);
    }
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

  const openGuestCard = (guest: GuestRow, cardType: 'invitation' | 'thank-you') => {
    const isInvite = cardType === 'invitation';
    const content = website.draftContent || {};
    const childName = String(content.childName || content.celebrantName || 'Birthday Star');
    const childPhoto = String(content.childPhotoUrl || content.celebrantPhoto || '/themes/panda/images/card-bg-panda.png');
    const eventDate = String(content.eventDate || '2026-12-12');
    const eventTime = String(content.eventTime || '17:00');
    const venueName = String(content.venueName || 'Bamboo Garden Pavilion');
    const venueAddress = String(content.venueAddress || '');
    const title = isInvite ? `You're Invited!` : 'Thank You!';
    const body = isInvite
      ? `Please join us for a joyful afternoon celebrating ${childName}'s birthday with family, friends, and treats!`
      : 'Thank you for celebrating with us and making this birthday moment unforgettable. Your love and warm wishes mean the world to our family.';

    const popup = window.open('', '_blank', 'width=760,height=900');
    if (!popup) {
      setError('Please allow pop-ups to generate guest cards.');
      return;
    }

    popup.document.write(`<!doctype html>
<html>
<head>
  <title>${title} - ${guest.name}</title>
  <style>
    * { box-sizing: border-box; }
    body { margin:0; min-height:100vh; display:grid; place-items:center; background:#dde6d8; font-family:Georgia,serif; }
    .modal { width:660px; min-height:780px; background:#fff; border-radius:22px; overflow:hidden; box-shadow:0 24px 70px rgba(41,75,53,.22); }
    .head { height:62px; display:flex; align-items:center; padding:0 22px; border-bottom:1px solid #e6ece3; font-family:Arial,sans-serif; font-weight:800; color:#294b35; }
    .head span { color:#d9a94a; margin-right:8px; }
    .close { margin-left:auto;border:0;background:none;font-size:22px;color:#688265;cursor:pointer; }
    .canvas { margin:18px 24px 0; min-height:610px; border-radius:14px; background:radial-gradient(circle at 50% 28%,#fff 0,#fdfefb 38%,#eef5e8 100%); border:1px solid #eef1ec; position:relative; text-align:center; overflow:hidden; }
    .bamboo { position:absolute;width:9px;height:430px;bottom:0;opacity:.55;background:repeating-linear-gradient(to bottom,#90a77c 0,#90a77c 64px,#6f8e63 64px,#6f8e63 72px); }
    .bamboo.left{left:28px}.bamboo.right{right:28px}
    .leaf{position:absolute;width:48px;height:22px;border-radius:100% 0 100% 0;background:#b6cba6}
    .l1{left:18px;top:170px;transform:rotate(20deg)}.l2{left:42px;top:260px;transform:rotate(-25deg)}.r1{right:18px;top:190px;transform:rotate(-20deg)}.r2{right:42px;top:300px;transform:rotate(25deg)}
    .characters{height:235px;display:flex;align-items:flex-end;justify-content:center;gap:18px;padding-top:30px}
    .panda{width:112px;height:112px;border-radius:50%;background:#fff;border:5px solid #294b35;position:relative;box-shadow:0 10px 20px rgba(41,75,53,.12)}
    .panda:before,.panda:after{content:"";position:absolute;width:34px;height:34px;border-radius:50%;background:#294b35;top:-14px}.panda:before{left:-8px}.panda:after{right:-8px}
    .eye{position:absolute;width:20px;height:28px;border-radius:50%;background:#294b35;top:38px}.eye.left{left:24px;transform:rotate(18deg)}.eye.right{right:24px;transform:rotate(-18deg)}
    .nose{position:absolute;width:15px;height:11px;border-radius:50%;background:#294b35;left:44px;top:68px}.smile{position:absolute;width:22px;height:12px;border-bottom:3px solid #294b35;border-radius:50%;left:40px;top:78px}
    .hat{position:absolute;width:0;height:0;border-left:20px solid transparent;border-right:20px solid transparent;border-bottom:44px solid #d9b66f;top:-46px;left:31px}
    .photo{width:170px;height:170px;border-radius:50%;object-fit:cover;border:8px solid white;outline:4px solid #789b63;box-shadow:0 14px 28px rgba(41,75,53,.18);margin-bottom:-8px;background:#eef4e9}
    .script{margin-top:18px;color:#789b63;font-size:23px;font-style:italic}
    h1{color:#294b35;font-family:'Trebuchet MS',Arial,sans-serif;font-size:31px;margin:8px 20px 14px;line-height:1.12}
    .guest-label{font-family:Arial,sans-serif;font-size:11px;letter-spacing:2px;color:#688265;margin-top:12px}.guest-name{color:#294b35;font-family:'Trebuchet MS',Arial,sans-serif;font-size:24px;font-weight:800;margin:6px 0 12px}
    .body{max-width:470px;margin:0 auto 16px;color:#688265;font-family:Arial,sans-serif;font-size:14px;line-height:1.55}
    .details{width:430px;margin:12px auto 0;display:grid;grid-template-columns:1fr 1fr;gap:8px;text-align:left}.detail{background:rgba(255,255,255,.88);border:1px solid #dfe8da;border-radius:12px;padding:10px 12px;color:#294b35;font-family:Arial,sans-serif;font-size:12px}.detail.full{grid-column:1/-1}
    .footer{height:82px;display:flex;align-items:center;justify-content:flex-end;gap:10px;padding:0 24px}.action{border:1px solid #d7e1d2;background:#fff;color:#294b35;border-radius:9px;padding:11px 18px;font-family:Arial,sans-serif;font-weight:800;cursor:pointer}.primary{background:#294b35;color:#fff;border-color:#294b35}
    @media print{body{background:white}.modal{box-shadow:none;border-radius:0;width:100%}.head,.footer{display:none}.canvas{margin:0;border:0;height:100vh}}
  </style>
</head>
<body>
  <div class="modal">
    <div class="head"><span>✦</span> Personalized ${isInvite ? 'Invitation' : 'Thank You'} eCard <button class="close" onclick="window.close()">×</button></div>
    <div class="canvas">
      <div class="bamboo left"></div><div class="bamboo right"></div>
      <div class="leaf l1"></div><div class="leaf l2"></div><div class="leaf r1"></div><div class="leaf r2"></div>
      <div class="characters">
        <div class="panda"><div class="hat"></div><div class="eye left"></div><div class="eye right"></div><div class="nose"></div><div class="smile"></div></div>
        <img class="photo" src="${childPhoto}" alt="${childName}" />
        <div class="panda"><div class="hat"></div><div class="eye left"></div><div class="eye right"></div><div class="nose"></div><div class="smile"></div></div>
      </div>
      <div class="script">${isInvite ? 'You Are Invited to' : 'With Love & Gratitude'}</div>
      <h1>${childName}&apos;s 1st Birthday Party</h1>
      ${isInvite ? `<div class="guest-label">INVITED GUEST</div><div class="guest-name">${guest.name}</div>` : `<div class="guest-name">Thank You, ${guest.name}</div>`}
      <p class="body">${body}</p>
      ${isInvite ? `<div class="details"><div class="detail">📅 ${eventDate}</div><div class="detail">🕒 ${eventTime}</div><div class="detail full">📍 ${venueName}${venueAddress ? ' · ' + venueAddress : ''}</div></div>` : ''}
    </div>
    <div class="footer"><button class="action" onclick="window.close()">Cancel</button><button class="action primary" onclick="window.print()">Print / Save PDF</button></div>
  </div>
</body>
</html>`);
    popup.document.close();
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
            Guest List ({filteredGuests.length})
          </Typography>
          <TableSearchExportBar
            search={search}
            onSearchChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            exportFileName={`${website.slug}-guest-list`}
            exportHeaders={['Name', 'Phone', 'Email', 'RSVP Status']}
            exportRows={filteredGuests.map((g) => [g.name, g.phone || '', g.email || '', g.rsvpStatus])}
          />
          {isLoadingGuests ? (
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
                {[0, 1, 2, 3, 4].map((row) => (
                  <TableRow key={row}>
                    {[0, 1, 2, 3, 4].map((column) => (
                      <TableCell key={column}>
                        <Skeleton
                          variant={column === 3 ? 'rounded' : 'text'}
                          width={column === 3 ? 96 : column === 4 ? 44 : '75%'}
                          height={column === 3 ? 24 : 20}
                          animation="wave"
                        />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : guests.length === 0 ? (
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
                {pagedGuests.map((g) => (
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
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => setEcardGuest({ name: g.name, mode: 'invite' })}
                        title="Invitation E-Card"
                      >
                        <CardMembershipIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => setEcardGuest({ name: g.name, mode: 'thankyou' })}
                        title="Thank You E-Card"
                      >
                        <FavoriteBorderIcon fontSize="small" />
                      </IconButton>
                      {g.email && (
                        <IconButton
                          size="small"
                          color="secondary"
                          title="Send Invitation Email"
                          onClick={async () => {
                            setMsg('');
                            const res = await fetch('/api/invitations/send', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({
                                websiteId: website.id,
                                guestIds: [g.id],
                                subject: `You're Invited to ${website.title}!`,
                                message: `Hi ${g.name}, we would love to celebrate with you!`,
                              }),
                            });
                            if (res.ok) setMsg(`Email sent to ${g.email}!`);
                          }}
                        >
                          <EmailOutlinedIcon fontSize="small" />
                        </IconButton>
                      )}
                      <Stack direction="row" spacing={0.5} justifyContent="flex-end" alignItems="center">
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
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => openGuestCard(g, 'invitation')}
                          title="Generate Invitation Card"
                          aria-label={`Generate invitation card for ${g.name}`}
                        >
                          <MailOutlineIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="secondary"
                          onClick={() => openGuestCard(g, 'thank-you')}
                          title="Generate Thank You Card"
                          aria-label={`Generate thank you card for ${g.name}`}
                        >
                          <FavoriteBorderIcon fontSize="small" />
                        </IconButton>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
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

      {website.theme.slug === 'barbie-theme' ? (
        <PrincessECardModal
          open={Boolean(ecardGuest)}
          onClose={() => setEcardGuest(null)}
          guestName={ecardGuest?.name || ''}
          mode={ecardGuest?.mode || 'invite'}
          childName={String(website.draftContent?.celebrantName || website.draftContent?.childName || 'Princess')}
          age={Number(website.draftContent?.age || 1)}
          eventDate={String(website.draftContent?.eventDate || '2026-12-28')}
          eventTime={String(website.draftContent?.eventTime || '18:00')}
          venueName={String(website.draftContent?.venueName || 'Royal Palace')}
          childPhotoUrl={String(
            website.draftContent?.celebrantPhoto || website.draftContent?.childPhotoUrl || ''
          )}
        />
      ) : (
        <PandaECardModal
          open={Boolean(ecardGuest)}
          onClose={() => setEcardGuest(null)}
          guestName={ecardGuest?.name || ''}
          mode={ecardGuest?.mode || 'invite'}
          childName={String(website.draftContent?.childName || 'Birthday Star')}
          age={Number(website.draftContent?.age || 1)}
          eventDate={String(website.draftContent?.eventDate || '2026-12-20')}
          eventTime={String(website.draftContent?.eventTime || '17:00')}
          venueName={String(website.draftContent?.venueName || 'Venue')}
          childPhotoUrl={String(
            website.draftContent?.childPhotoUrl || website.draftContent?.celebrantPhoto || ''
          )}
        />
      )}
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
