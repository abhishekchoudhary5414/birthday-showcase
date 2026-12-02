import React from 'react';
import { redirect } from 'next/navigation';
import {
  Box,
  Typography,
  Grid2 as Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  Stack,
  Avatar,
} from '@mui/material';
import CloudQueueIcon from '@mui/icons-material/CloudQueue';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import YouTubeIcon from '@mui/icons-material/YouTube';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { AdminShell } from '@/components/admin/AdminShell';

export default async function IntegrationsPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/admin/login');

  const activeWebsite = await prisma.website.findFirst({
    where: user.selectedWebsiteId
      ? { id: user.selectedWebsiteId, userId: user.id }
      : { userId: user.id },
    include: { theme: true },
  });

  const records = await prisma.oAuthIntegration.findMany({
    where: {
      userId: user.id,
      websiteId: activeWebsite?.id || null,
    },
  });

  const ytAccount = (prisma as any).connectedAccount
    ? await (prisma as any).connectedAccount.findFirst({
        where: {
          customerId: user.id,
          provider: 'YOUTUBE',
          connectionStatus: 'CONNECTED',
        },
      })
    : null;

  const byProvider: Record<string, { isConnected: boolean; accountEmail?: string | null }> = Object.fromEntries(
    records.map((r) => [r.provider, { isConnected: r.isConnected, accountEmail: r.accountEmail }])
  );

  if (ytAccount) {
    byProvider['YOUTUBE'] = {
      isConnected: true,
      accountEmail: ytAccount.channelName || ytAccount.accountEmail || 'Connected YouTube Channel',
    };
  }
  const isBarbie = /barbie|princess/i.test(activeWebsite?.theme.slug || '');
  const themeAccent = isBarbie ? '#d81b60' : '#2e7d32';
  const bannerGradient = isBarbie
    ? 'linear-gradient(135deg, #ad1457 0%, #d81b60 55%, #ec407a 100%)'
    : 'linear-gradient(135deg, #1b5e20 0%, #2e7d32 55%, #43a047 100%)';

  const providers = [
    {
      key: 'GOOGLE_DRIVE',
      slug: 'google-drive',
      title: 'Google Drive',
      desc: 'Import & store compressed photos in your Google Drive.',
      icon: <CloudQueueIcon fontSize="medium" />,
      accent: '#1a73e8',
      bgTint: 'rgba(26, 115, 232, 0.1)',
    },
    {
      key: 'GMAIL',
      slug: 'gmail',
      title: 'Gmail',
      desc: 'Send birthday invitations and RSVP reminders from your Gmail.',
      icon: <MailOutlineIcon fontSize="medium" />,
      accent: '#ea4335',
      bgTint: 'rgba(234, 67, 53, 0.1)',
    },
    {
      key: 'YOUTUBE',
      slug: 'youtube',
      title: 'YouTube',
      desc: 'Connect your YouTube channel to host & manage your birthday livestream.',
      icon: <YouTubeIcon fontSize="medium" />,
      accent: '#ff0000',
      bgTint: 'rgba(255, 0, 0, 0.1)',
    },
  ];

  const connectedCount = providers.filter((p) => Boolean(byProvider[p.key]?.isConnected)).length;

  return (
    <AdminShell userRole={user.role} userName={user.name} themeSlug={activeWebsite?.theme.slug}>
      <Stack spacing={3.5}>
        {/* Theme-Adaptive Header Banner */}
        <Card
          sx={{
            background: bannerGradient,
            color: '#ffffff',
            border: 'none',
            borderRadius: 4,
            position: 'relative',
            overflow: 'hidden',
            boxShadow: isBarbie
              ? '0 12px 30px rgba(216, 27, 96, 0.2)'
              : '0 12px 30px rgba(46, 125, 50, 0.2)',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              top: -35,
              right: -35,
              width: 150,
              height: 150,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.12)',
              pointerEvents: 'none',
            }}
          />
          <CardContent sx={{ p: { xs: 3, md: 3.5 }, position: 'relative', zIndex: 1 }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              spacing={2}
            >
              <Box>
                <Stack direction="row" spacing={1} alignItems="center" mb={1}>
                  <Chip
                    size="small"
                    icon={<LockOutlinedIcon sx={{ color: '#fff !important', fontSize: 14 }} />}
                    label="Encrypted & Isolated OAuth"
                    sx={{
                      bgcolor: 'rgba(255,255,255,0.2)',
                      color: '#ffffff',
                      fontWeight: 700,
                      backdropFilter: 'blur(6px)',
                    }}
                  />
                  <Chip
                    size="small"
                    label={`${connectedCount} of ${providers.length} Connected`}
                    sx={{
                      bgcolor: 'rgba(255,255,255,0.2)',
                      color: '#ffffff',
                      fontWeight: 700,
                    }}
                  />
                </Stack>
                <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.02em' }}>
                  Connect Accounts
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.88)', mt: 0.5 }}>
                  Each website has isolated, encrypted OAuth connections for seamless media &amp; invitations.
                </Typography>
              </Box>
            </Stack>
          </CardContent>
        </Card>

        <Grid container spacing={3}>
          {providers.map((p) => {
            const conn = byProvider[p.key];
            const isConnected = Boolean(conn?.isConnected);
            return (
              <Grid key={p.key} size={{ xs: 12, md: 4 }}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    borderRadius: 4,
                    border: `1px solid ${
                      isConnected
                        ? 'rgba(46, 125, 50, 0.35)'
                        : isBarbie
                          ? 'rgba(216,27,96,0.14)'
                          : 'rgba(46,125,50,0.14)'
                    }`,
                    transition: 'transform 0.22s ease, box-shadow 0.22s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: isBarbie
                        ? '0 14px 32px rgba(216, 27, 96, 0.12)'
                        : '0 14px 32px rgba(46, 125, 50, 0.12)',
                    },
                  }}
                >
                  <CardContent sx={{ flexGrow: 1, p: 3 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2.5}>
                      <Avatar
                        sx={{
                          bgcolor: p.bgTint,
                          color: p.accent,
                          width: 48,
                          height: 48,
                          borderRadius: 3,
                        }}
                      >
                        {p.icon}
                      </Avatar>
                      <Chip
                        size="small"
                        icon={isConnected ? <CheckCircleIcon sx={{ fontSize: 15 }} /> : undefined}
                        label={isConnected ? 'Connected' : 'Not Connected'}
                        color={isConnected ? (isBarbie ? 'secondary' : 'success') : 'default'}
                        sx={{ fontWeight: 700 }}
                      />
                    </Stack>
                    <Typography variant="h6" fontWeight={800} gutterBottom>
                      {p.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                      {p.desc}
                    </Typography>
                    {conn?.accountEmail && (
                      <Box
                        sx={{
                          mt: 2,
                          px: 1.5,
                          py: 0.9,
                          borderRadius: 2,
                          bgcolor: 'rgba(46, 125, 50, 0.08)',
                          border: '1px solid rgba(46, 125, 50, 0.18)',
                        }}
                      >
                        <Typography variant="caption" color="success.dark" fontWeight={700} display="block" noWrap>
                          Account: {conn.accountEmail}
                        </Typography>
                      </Box>
                    )}
                  </CardContent>
                  <CardActions sx={{ p: 3, pt: 0 }}>
                    {isConnected ? (
                      <form action={`/api/integrations/${p.slug}/disconnect`} method="POST" style={{ width: '100%' }}>
                        <Button
                          type="submit"
                          variant="outlined"
                          color="error"
                          fullWidth
                          sx={{ borderRadius: 2.5, fontWeight: 700, py: 1 }}
                        >
                          Disconnect
                        </Button>
                      </form>
                    ) : (
                      <Button
                        href={`/api/integrations/${p.slug}/connect`}
                        variant="contained"
                        fullWidth
                        sx={{
                          bgcolor: themeAccent,
                          borderRadius: 2.5,
                          fontWeight: 700,
                          py: 1,
                        }}
                      >
                        Connect {p.title}
                      </Button>
                    )}
                  </CardActions>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      </Stack>
    </AdminShell>
  );
}
