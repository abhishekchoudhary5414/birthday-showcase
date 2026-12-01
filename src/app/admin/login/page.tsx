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
  CircularProgress,
  Chip,
} from '@mui/material';
import MailRoundedIcon from '@mui/icons-material/MailRounded';
import LockRoundedIcon from '@mui/icons-material/LockRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CelebrationIcon from '@mui/icons-material/Celebration';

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
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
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
        position: 'relative',
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        overflow: 'hidden',
        px: { xs: 2, sm: 4 },
        py: { xs: 3, sm: 5 },
        background:
          'radial-gradient(circle at 12% 18%, rgba(236,72,153,.20), transparent 24%), radial-gradient(circle at 88% 82%, rgba(99,102,241,.20), transparent 26%), linear-gradient(135deg, #fef7fb 0%, #f6f7ff 48%, #eefbff 100%)',
      }}
    >
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          width: 220,
          height: 220,
          borderRadius: '50%',
          border: '1px solid rgba(236,72,153,.12)',
          top: -80,
          right: -50,
          boxShadow: '0 0 0 34px rgba(99,102,241,.025), 0 0 0 68px rgba(236,72,153,.018)',
        }}
      />

      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
        <Card
          elevation={0}
          sx={{
            maxWidth: 980,
            mx: 'auto',
            overflow: 'hidden',
            borderRadius: { xs: '24px', md: '32px' },
            border: '1px solid rgba(255,255,255,.9)',
            bgcolor: 'rgba(255,255,255,.82)',
            backdropFilter: 'blur(18px)',
            boxShadow: '0 30px 90px rgba(67,56,202,.16), 0 12px 36px rgba(15,23,42,.07)',
          }}
        >
          <Grid container sx={{ minHeight: { md: 610 } }}>
            <Grid
              size={{ xs: 12, md: 5.2 }}
              sx={{
                position: 'relative',
                display: { xs: 'none', md: 'flex' },
                flexDirection: 'column',
                justifyContent: 'space-between',
                p: 5,
                overflow: 'hidden',
                color: '#fff',
                background: 'linear-gradient(145deg, #5b4bc4 0%, #7c3aed 52%, #ec4899 100%)',
              }}
            >
              <Box
                aria-hidden
                sx={{
                  position: 'absolute',
                  inset: 0,
                  opacity: 0.18,
                  backgroundImage:
                    'radial-gradient(circle, white 1.5px, transparent 1.5px), radial-gradient(circle, white 1px, transparent 1px)',
                  backgroundSize: '42px 42px, 28px 28px',
                  backgroundPosition: '0 0, 14px 14px',
                }}
              />

              <Stack spacing={3.5} sx={{ position: 'relative', zIndex: 1 }}>
                <Stack direction="row" spacing={1.25} alignItems="center">
                  <Box sx={{ width: 46, height: 46, display: 'grid', placeItems: 'center', borderRadius: '15px', bgcolor: 'rgba(255,255,255,.16)', border: '1px solid rgba(255,255,255,.22)' }}>
                    <CelebrationIcon />
                  </Box>
                  <Typography fontWeight={900} letterSpacing="-.02em" fontSize="1.05rem">
                    BirthdayShowcase
                  </Typography>
                </Stack>

                <Box>
                  <Chip
                    label="CUSTOMER ADMIN"
                    size="small"
                    sx={{ mb: 2.5, px: 0.5, height: 28, bgcolor: 'rgba(255,255,255,.14)', color: '#fff', border: '1px solid rgba(255,255,255,.18)', fontWeight: 800, letterSpacing: '.08em' }}
                  />
                  <Typography sx={{ fontFamily: 'var(--font-fredoka), Fredoka, sans-serif', fontWeight: 900, fontSize: { md: '2.55rem' }, lineHeight: 1.05, letterSpacing: '-.035em' }}>
                    Make every<br />celebration shine.
                  </Typography>
                  <Typography sx={{ mt: 2, maxWidth: 310, color: 'rgba(255,255,255,.78)', lineHeight: 1.75, fontSize: '.92rem' }}>
                    Manage your website, guests, wishes, media and memories from one beautiful dashboard.
                  </Typography>
                </Box>
              </Stack>

              <Stack spacing={1.35} sx={{ position: 'relative', zIndex: 1 }}>
                {['Theme-adaptive dashboard', 'Instant publishing', 'Guests, gifts and memories'].map((item) => (
                  <Stack key={item} direction="row" spacing={1.25} alignItems="center">
                    <CheckCircleIcon sx={{ fontSize: 18, color: '#fdf2f8' }} />
                    <Typography variant="body2" fontWeight={700}>{item}</Typography>
                  </Stack>
                ))}
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, md: 6.8 }} sx={{ display: 'flex', alignItems: 'center', bgcolor: 'rgba(255,255,255,.72)' }}>
              <Box sx={{ width: '100%', px: { xs: 3, sm: 6, md: 7 }, py: { xs: 4.5, sm: 6 } }}>
                {initializing ? (
                  <Stack spacing={2.5}>
                    <Skeleton variant="rounded" width={52} height={52} />
                    <Skeleton variant="text" width="65%" height={48} />
                    <Skeleton variant="text" width="85%" height={24} />
                    <Skeleton variant="rounded" height={58} />
                    <Skeleton variant="rounded" height={58} />
                    <Skeleton variant="rounded" height={52} />
                  </Stack>
                ) : (
                  <Stack spacing={3.25}>
                    <Box>
                      <Box sx={{ width: 52, height: 52, mb: 2, display: 'grid', placeItems: 'center', borderRadius: '17px', bgcolor: '#f1efff', color: '#635bdb', boxShadow: 'inset 0 0 0 1px rgba(99,91,219,.08)' }}>
                        <LockRoundedIcon />
                      </Box>
                      <Typography variant="h4" sx={{ fontFamily: 'var(--font-fredoka), Fredoka, sans-serif', fontWeight: 900, letterSpacing: '-.03em', color: '#172033' }}>
                        Welcome back
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, lineHeight: 1.65 }}>
                        Sign in to continue to your birthday showcase.
                      </Typography>
                    </Box>

                    {error && (
                      <Alert severity="error" variant="filled" sx={{ borderRadius: '14px', bgcolor: '#dc2626', '& .MuiAlert-message': { width: '100%' } }}>
                        {error}
                      </Alert>
                    )}

                    <Box component="form" onSubmit={handleSubmit}>
                      <Stack spacing={2.25}>
                        <TextField
                          label="Email address"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value.trimStart())}
                          onBlur={() => setEmail((value) => value.trim().toLowerCase())}
                          required
                          autoComplete="email"
                          fullWidth
                          placeholder="you@example.com"
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <MailRoundedIcon sx={{ color: '#8b95a7', fontSize: 21 }} />
                              </InputAdornment>
                            ),
                          }}
                          sx={{ '& .MuiOutlinedInput-root': { height: 58, borderRadius: '16px', bgcolor: '#fff', '& fieldset': { borderColor: '#dde3ed' }, '&:hover fieldset': { borderColor: '#a9a4e8' }, '&.Mui-focused': { boxShadow: '0 0 0 4px rgba(99,91,219,.08)' } } }}
                        />

                        <TextField
                          label="Password"
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                          autoComplete="current-password"
                          fullWidth
                          placeholder="Enter your password"
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <LockRoundedIcon sx={{ color: '#8b95a7', fontSize: 20 }} />
                              </InputAdornment>
                            ),
                            endAdornment: (
                              <InputAdornment position="end">
                                <IconButton onClick={() => setShowPassword((value) => !value)} edge="end" aria-label={showPassword ? 'Hide password' : 'Show password'}>
                                  {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                                </IconButton>
                              </InputAdornment>
                            ),
                          }}
                          sx={{ '& .MuiOutlinedInput-root': { height: 58, borderRadius: '16px', bgcolor: '#fff', '& fieldset': { borderColor: '#dde3ed' }, '&:hover fieldset': { borderColor: '#a9a4e8' }, '&.Mui-focused': { boxShadow: '0 0 0 4px rgba(99,91,219,.08)' } } }}
                        />

                        <Button
                          type="submit"
                          variant="contained"
                          size="large"
                          disabled={loading}
                          endIcon={loading ? <CircularProgress size={18} color="inherit" /> : <ArrowForwardRoundedIcon />}
                          sx={{ mt: 0.5, height: 54, borderRadius: '16px', bgcolor: '#635bdb', boxShadow: '0 14px 28px rgba(99,91,219,.24)', textTransform: 'none', fontWeight: 800, fontSize: '.96rem', '&:hover': { bgcolor: '#5148c7', boxShadow: '0 16px 32px rgba(99,91,219,.28)' } }}
                        >
                          {loading ? 'Signing you in…' : 'Sign in to dashboard'}
                        </Button>
                      </Stack>
                    </Box>

                    <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ pt: 0.5 }}>
                      <Typography variant="caption" color="text.secondary">Secure customer access</Typography>
                      <Button component={Link} href="/" size="small" color="inherit" startIcon={<ArrowBackIcon />} sx={{ textTransform: 'none', fontWeight: 700 }}>
                        Back to showcase
                      </Button>
                    </Stack>
                  </Stack>
                )}
              </Box>
            </Grid>
          </Grid>
        </Card>
      </Container>
    </Box>
  );
}
