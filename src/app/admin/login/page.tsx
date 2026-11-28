'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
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
  Skeleton,
  InputAdornment,
  IconButton,
} from '@mui/material';
import CelebrationIcon from '@mui/icons-material/Celebration';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setInitializing(false), 350);
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      if (data.mustChangePassword) {
        router.push('/admin/change-password');
      } else {
        router.push('/admin/dashboard');
      }
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed');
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
                  Welcome Back
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  Manage your purchased birthday websites, guest RSVPs, and photo galleries in one place.
                </Typography>
              </Stack>

              <Stack spacing={1.5} pt={4}>
                {[
                  'Theme-adaptive Admin Dashboard',
                  'Google Drive & Gmail Integration',
                  'Instant Live Publishing & QR Codes',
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

            {/* Right Login Form */}
            <Grid size={{ xs: 12, md: 7 }}>
              <CardContent sx={{ p: { xs: 3, sm: 5 } }}>
                {initializing ? (
                  <Stack spacing={2.5}>
                    <Skeleton variant="circular" width={44} height={44} />
                    <Skeleton variant="text" width="60%" height={36} />
                    <Skeleton variant="text" width="80%" height={20} />
                    <Skeleton variant="rounded" height={56} />
                    <Skeleton variant="rounded" height={56} />
                    <Skeleton variant="rounded" height={44} />
                  </Stack>
                ) : (
                  <Stack spacing={3}>
                    <Box>
                      <LockOpenIcon color="primary" fontSize="large" />
                      <Typography variant="h5" fontWeight={800} mt={1}>
                        Sign In to Dashboard
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Enter your email and password (or temporary password from email)
                      </Typography>
                    </Box>

                    {error && <Alert severity="error">{error}</Alert>}

                    <form onSubmit={handleSubmit}>
                      <Stack spacing={2.5}>
                        <TextField
                          label="Email Address"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          fullWidth
                        />
                        <TextField
                          label="Password"
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                          fullWidth
                          InputProps={{
                            endAdornment: (
                              <InputAdornment position="end">
                                <IconButton
                                  onClick={() => setShowPassword((prev) => !prev)}
                                  edge="end"
                                  aria-label="Toggle password visibility"
                                >
                                  {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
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
                          {loading ? 'Signing in...' : 'Sign In'}
                        </Button>
                      </Stack>
                    </form>

                    {loading && (
                      <Stack spacing={1}>
                        <Skeleton variant="rounded" height={14} width="70%" />
                        <Skeleton variant="rounded" height={14} width="45%" />
                      </Stack>
                    )}

                    <Box textAlign="center">
                      <Button
                        component={Link}
                        href="/"
                        size="small"
                        color="inherit"
                        startIcon={<ArrowBackIcon />}
                      >
                        Back to Showcase
                      </Button>
                    </Box>
                  </Stack>
                )}
              </CardContent>
            </Grid>
          </Grid>
        </Card>
      </Container>
    </Box>
  );
}
