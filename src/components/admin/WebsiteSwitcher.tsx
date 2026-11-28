'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Backdrop,
  Box,
  Stack,
  Skeleton,
  Grid2 as Grid,
  Card,
  CardContent,
  Button,
  Alert,
  Typography,
  CircularProgress,
} from '@mui/material';

interface Option {
  id: string;
  label: string;
}

export function WebsiteSwitcher({
  options,
  selectedId,
}: {
  options: Option[];
  selectedId: string;
}) {
  const router = useRouter();
  const [switching, setSwitching] = useState(false);
  const [switchError, setSwitchError] = useState('');
  const [pendingId, setPendingId] = useState('');

  useEffect(() => {
    setSwitching(false);
    setSwitchError('');
  }, [selectedId]);

  const performSwitch = async (websiteId: string) => {
    if (switching && pendingId === websiteId) return;
    setPendingId(websiteId);
    setSwitching(true);
    setSwitchError('');
    try {
      const res = await fetch('/api/user/selected-website', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ websiteId }),
      });
      if (!res.ok) throw new Error('Failed to switch theme');
      window.location.href = '/admin/dashboard';
    } catch {
      setSwitchError('Unable to switch theme. Please try again.');
    }
  };

  if (options.length === 0) return null;

  return (
    <>
      <FormControl
        size="small"
        sx={{
          minWidth: { xs: 140, sm: 220 },
          maxWidth: { xs: '58vw', sm: 280 },
          bgcolor: 'background.paper',
          borderRadius: 1,
        }}
      >
        <InputLabel>Select Website</InputLabel>
        <Select
          value={selectedId}
          label="Select Website"
          disabled={switching}
          MenuProps={{ sx: { zIndex: 1600 } }}
          sx={{
            '& .MuiSelect-select': {
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            },
          }}
          onChange={(e) => performSwitch(e.target.value)}
        >
          {options.map((opt) => (
            <MenuItem key={opt.id} value={opt.id}>
              {opt.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <Backdrop
        open={switching}
        sx={{ zIndex: 1400, bgcolor: 'background.default', alignItems: 'stretch', justifyContent: 'flex-start' }}
      >
        <Box sx={{ display: 'flex', width: '100%', minHeight: '100vh' }}>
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
          <Box sx={{ flexGrow: 1, p: { xs: 2, md: 4 }, overflowY: 'auto' }}>
            <Stack spacing={3}>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <CircularProgress size={22} />
                <Typography variant="subtitle1" fontWeight={700}>
                  Preparing your experience...
                </Typography>
              </Stack>
              {switchError && (
                <Alert
                  severity="error"
                  action={
                    <Button color="inherit" size="small" onClick={() => performSwitch(pendingId)}>
                      Retry
                    </Button>
                  }
                >
                  {switchError}
                </Alert>
              )}
              <Skeleton variant="rounded" height={120} sx={{ borderRadius: 3 }} animation="wave" />
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Card>
                    <Skeleton variant="rectangular" height={170} animation="wave" />
                    <CardContent>
                      <Skeleton variant="text" width="60%" height={28} animation="wave" />
                      <Skeleton variant="text" width="40%" height={20} animation="wave" />
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
              <Grid container spacing={3}>
                {[1, 2, 3, 4].map((i) => (
                  <Grid key={i} size={{ xs: 6, md: 3 }}>
                    <Card>
                      <CardContent>
                        <Skeleton variant="text" width="75%" height={20} animation="wave" />
                        <Skeleton variant="text" width="40%" height={36} animation="wave" />
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Stack>
          </Box>
        </Box>
      </Backdrop>
    </>
  );
}
