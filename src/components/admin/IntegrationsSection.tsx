'use client';

import React, { useEffect, useState } from 'react';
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
  Skeleton,
} from '@mui/material';
import CloudQueueIcon from '@mui/icons-material/CloudQueue';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import YouTubeIcon from '@mui/icons-material/YouTube';

interface IntegrationRow {
  provider: string;
  accountEmail: string | null;
  isConnected: boolean;
}

export function IntegrationsSection() {
  const [records, setRecords] = useState<IntegrationRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/integrations/status')
      .then((r) => (r.ok ? r.json() : { integrations: [] }))
      .then((data) => setRecords(data?.integrations || []))
      .catch(() => setRecords([]))
      .finally(() => setLoading(false));
  }, []);

  const byProvider = Object.fromEntries(records.map((r) => [r.provider, r]));

  const providers = [
    {
      key: 'GOOGLE_DRIVE',
      slug: 'google-drive',
      title: 'Google Drive',
      desc: 'Import & store compressed photos in your Google Drive.',
      icon: <CloudQueueIcon color="primary" fontSize="large" />,
    },
    {
      key: 'GMAIL',
      slug: 'gmail',
      title: 'Gmail',
      desc: 'Send birthday invitations and RSVP reminders from your Gmail.',
      icon: <MailOutlineIcon color="primary" fontSize="large" />,
    },
    {
      key: 'YOUTUBE',
      slug: 'youtube',
      title: 'YouTube',
      desc: 'Connect your own YouTube channel for birthday livestream broadcasts.',
      icon: <YouTubeIcon color="error" fontSize="large" />,
    },
  ];

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h4" fontWeight={800} gutterBottom>
          Connect Accounts
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Each website has isolated, encrypted OAuth connections.
        </Typography>
      </Box>

      {loading ? (
        <Grid container spacing={3}>
          {[1, 2, 3].map((i) => (
            <Grid key={i} size={{ xs: 12, md: 4 }}>
              <Skeleton variant="rounded" height={210} />
            </Grid>
          ))}
        </Grid>
      ) : (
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
                    {isConnected && conn?.accountEmail && (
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
                      <Button href={`/api/integrations/${p.slug}/connect`} variant="contained" fullWidth>
                        Connect {p.title}
                      </Button>
                    )}
                  </CardActions>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}
    </Stack>
  );
}
