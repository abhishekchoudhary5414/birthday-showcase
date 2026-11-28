'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Container,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Alert,
  Stack,
  Grid2 as Grid,
  InputAdornment,
  IconButton,
  Skeleton,
} from '@mui/material';
import CelebrationIcon from '@mui/icons-material/Celebration';
import LockResetIcon from '@mui/icons-material/LockReset';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';

export default function ChangePasswordPage() {
  const router = useRouter();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update password');
      router.push('/admin/dashboard');
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        bgcolor: 'background.default',
        py: 4,
      }}
    >
      <Container maxWidth="md">
        <Card sx={{ overflow: 'hidden', borderRadius: 4 }}>
          <Grid container>
            {/* Left Brand Panel */}
            <Grid
              size={{ xs: 12, md: 5 }}
              className="saas-gradient-hero"
              sx={{
                p: 4,
                display: { xs: 'none', md: 'flex' },
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <Stack spacing={2}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <CelebrationIcon fontSize="large" />
                  <Typography variant="h6" fontWeight={800}>
                    BirthdayShowcase
                  </Typography>
                </Stack>
                <Typography variant="h4" fontWeight={800} pt={2}>
                  Secure Your Account
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  Replace your temporary password with a personal password to unlock your birthday website dashboard.
                </Typography>
              </Stack>

              <Stack spacing={1.5} pt={4}>
                {[
                  'Minimum 8 characters required',
                  'Bcrypt encrypted password storage',
                  'Instant access to your live website',
                ].map((item) => (
                  <Stack key={item} direction="row" spacing={1} alignItems="center">
                    <CheckCircleIcon fontSize="small" />
                    <Typography variant="caption" fontWeight={600}>
                      {item}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </Grid>

            {/* Right Form Panel */}
            <Grid size={{ xs: 12, md: 7 }}>
              <CardContent sx={{ p: { xs: 3, sm: 5 } }}>
                <Stack spacing={3}>
                  <Box>
                    <LockResetIcon color="primary" fontSize="large" />
                    <Typography variant="h5" fontWeight={800} mt={1}>
                      Set Your New Password
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Choose a strong password for future logins
                    </Typography>
                  </Box>

                  {error && <Alert severity="error">{error}</Alert>}

                  <form onSubmit={handleSubmit}>
                    <Stack spacing={2.5}>
                      <TextField
                        label="New Password"
                        type={showNew ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                        fullWidth
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton onClick={() => setShowNew((p) => !p)} edge="end">
                                {showNew ? <VisibilityOffIcon /> : <VisibilityIcon />}
                              </IconButton>
                            </InputAdornment>
                          ),
                        }}
                      />
                      <TextField
                        label="Confirm New Password"
                        type={showConfirm ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        fullWidth
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton onClick={() => setShowConfirm((p) => !p)} edge="end">
                                {showConfirm ? <VisibilityOffIcon /> : <VisibilityIcon />}
                              </IconButton>
                            </InputAdornment>
                          ),
                        }}
                      />
                      <Button
                        type="submit"
                        variant="contained"
                        size="large"
                        disabled={loading}
                        fullWidth
                        sx={{ borderRadius: 99, py: 1.4 }}
                      >
                        {loading ? 'Updating...' : 'Update Password & Enter Dashboard'}
                      </Button>
                    </Stack>
                  </form>

                  {loading && (
                    <Stack spacing={1}>
                      <Skeleton variant="rounded" height={14} width="70%" />
                      <Skeleton variant="rounded" height={14} width="45%" />
                    </Stack>
                  )}
                </Stack>
              </CardContent>
            </Grid>
          </Grid>
        </Card>
      </Container>
    </Box>
  );
}
