import React from 'react';
import { Box, Container, Grid2 as Grid, Skeleton, Stack } from '@mui/material';

export default function AdminLoading() {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', p: { xs: 2, md: 4 } }}>
      <Container maxWidth="lg">
        <Stack spacing={4}>
          <Skeleton variant="rounded" height={140} />
          <Grid container spacing={3}>
            {[1, 2, 3, 4].map((i) => (
              <Grid key={i} size={{ xs: 6, md: 3 }}>
                <Skeleton variant="rounded" height={100} />
              </Grid>
            ))}
          </Grid>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, lg: 8 }}>
              <Skeleton variant="rounded" height={280} />
            </Grid>
            <Grid size={{ xs: 12, lg: 4 }}>
              <Skeleton variant="rounded" height={280} />
            </Grid>
          </Grid>
        </Stack>
      </Container>
    </Box>
  );
}
