import React from 'react';
import { Box, Grid2 as Grid, Skeleton, Stack, Card, CardContent } from '@mui/material';

export default function AdminDashboardLoading() {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Sidebar Skeleton */}
      <Box
        sx={{
          width: 260,
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          p: 2,
          borderRight: '1px solid var(--border)',
          bgcolor: 'background.paper',
        }}
      >
        <Skeleton variant="rounded" height={40} sx={{ mb: 3 }} animation="wave" />
        <Stack spacing={1}>
          {Array.from({ length: 10 }).map((_, i) => (
            <Skeleton key={i} variant="rounded" height={36} animation="wave" />
          ))}
        </Stack>
      </Box>

      {/* Main Content Skeleton */}
      <Box sx={{ flexGrow: 1, p: { xs: 2, md: 4 } }}>
        <Stack spacing={4}>
          {/* Welcome Banner */}
          <Skeleton variant="rounded" height={140} sx={{ borderRadius: 3 }} animation="wave" />

          {/* My Purchased Websites */}
          <Box>
            <Skeleton variant="text" width={220} height={36} sx={{ mb: 2 }} animation="wave" />
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, md: 6 }}>
                <Card>
                  <Skeleton variant="rectangular" height={190} animation="wave" />
                  <CardContent>
                    <Skeleton variant="text" width="60%" height={28} animation="wave" />
                    <Skeleton variant="text" width="40%" height={20} animation="wave" />
                    <Stack direction="row" spacing={1.5} mt={2}>
                      <Skeleton variant="rounded" height={38} width="50%" animation="wave" />
                      <Skeleton variant="rounded" height={38} width="50%" animation="wave" />
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>

          {/* 4 KPI Cards */}
          <Grid container spacing={3}>
            {[1, 2, 3, 4].map((i) => (
              <Grid key={i} size={{ xs: 6, md: 3 }}>
                <Card>
                  <CardContent>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Box sx={{ width: '60%' }}>
                        <Skeleton variant="text" width="80%" height={20} animation="wave" />
                        <Skeleton variant="text" width="40%" height={40} animation="wave" />
                      </Box>
                      <Skeleton variant="circular" width={48} height={48} animation="wave" />
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* RSVP Chart + Recent Activity */}
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, lg: 8 }}>
              <Card>
                <CardContent>
                  <Skeleton variant="text" width={240} height={28} sx={{ mb: 2 }} animation="wave" />
                  <Stack spacing={2}>
                    {[1, 2, 3, 4].map((i) => (
                      <Skeleton key={i} variant="rounded" height={24} animation="wave" />
                    ))}
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, lg: 4 }}>
              <Card>
                <CardContent>
                  <Skeleton variant="text" width={160} height={28} sx={{ mb: 2 }} animation="wave" />
                  <Stack spacing={1.5}>
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} variant="rounded" height={42} animation="wave" />
                    ))}
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Stack>
      </Box>
    </Box>
  );
}
