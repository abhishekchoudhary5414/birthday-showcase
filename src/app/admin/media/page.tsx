import React from 'react';
import { redirect } from 'next/navigation';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid2 as Grid,
  Chip,
  Stack,
} from '@mui/material';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { AdminShell } from '@/components/admin/AdminShell';

export default async function MediaLibraryPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/admin/login');

  const media = await prisma.media.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <AdminShell userRole={user.role} userName={user.name}>
      <Stack spacing={3}>
        <Box>
          <Typography variant="h4" fontWeight={800} gutterBottom>
            Media Library
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage uploaded photos, videos, and imported Google Drive or Instagram media.
          </Typography>
        </Box>

        {media.length === 0 ? (
          <Card sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="h6" gutterBottom>
              No media uploaded yet
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Connect Google Drive or Instagram in Integrations, or paste image URLs directly in your theme customizer.
            </Typography>
          </Card>
        ) : (
          <Grid container spacing={3}>
            {media.map((item) => (
              <Grid key={item.id} size={{ xs: 12, sm: 6, md: 4 }}>
                <Card>
                  <Box
                    component="img"
                    src={item.url}
                    alt={item.fileName}
                    sx={{ width: '100%', height: 180, objectFit: 'cover' }}
                  />
                  <CardContent>
                    <Typography variant="subtitle2" noWrap>
                      {item.fileName}
                    </Typography>
                    <Chip size="small" label={item.source} sx={{ mt: 1 }} />
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Stack>
    </AdminShell>
  );
}
