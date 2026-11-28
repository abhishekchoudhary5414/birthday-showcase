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
} from '@mui/material';
import CloudQueueIcon from '@mui/icons-material/CloudQueue';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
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

  const byProvider = Object.fromEntries(records.map((r) => [r.provider, r]));

  const providers = [
    {
      key: 'GOOGLE_DRIVE',
      slug: 'google-drive',
      title: 'Google Drive',
      desc: 'Import photos & videos from your personal Google Drive folders.',
      icon: <CloudQueueIcon color="primary" fontSize="large" />,
    },
    {
      key: 'GMAIL',
      slug: 'gmail',
      title: 'Gmail',
      desc: 'Send birthday invitations and RSVP reminders from your own Gmail.',
      icon: <MailOutlineIcon color="primary" fontSize="large" />,
    },
    {
      key: 'INSTAGRAM',
      slug: 'instagram',
      title: 'Instagram Professional',
      desc: 'Import supported media from your Instagram Business/Creator account.',
      icon: <PhotoCameraIcon color="secondary" fontSize="large" />,
    },
  ];

  return (
    <AdminShell userRole={user.role} userName={user.name} themeSlug={activeWebsite?.theme.slug}>
      <Stack spacing={3}>
        <Box>
          <Typography variant="h4" fontWeight={800} gutterBottom>
            Connected Integrations
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Each customer&apos;s OAuth tokens are encrypted and isolated.
          </Typography>
        </Box>

        <Grid container spacing={3}>
          {providers.map((p) => {
            const conn = byProvider[p.key];
            const isConnected = Boolean(conn?.isConnected);
            return (
              <Grid key={p.key} size={{ xs: 12, md: 4 }}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                      {p.icon}
                      <Chip
                        size="small"
                        label={isConnected ? 'Connected' : 'Not Connected'}
                        color={isConnected ? 'success' : 'default'}
                      />
                    </Stack>
                    <Typography variant="h6" fontWeight={700} gutterBottom>
                      {p.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {p.desc}
                    </Typography>
                    {conn?.accountEmail && (
                      <Typography variant="caption" color="primary" display="block" mt={1}>
                        Account: {conn.accountEmail}
                      </Typography>
                    )}
                  </CardContent>
                  <CardActions sx={{ p: 2, pt: 0 }}>
                    {isConnected ? (
                      <form action={`/api/integrations/${p.slug}/disconnect`} method="POST" style={{ width: '100%' }}>
                        <Button type="submit" variant="outlined" color="error" fullWidth>
                          Disconnect
                        </Button>
                      </form>
                    ) : (
                      <Button
                        href={`/api/integrations/${p.slug}/connect`}
                        variant="contained"
                        fullWidth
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
