'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Stack,
  Alert,
  Avatar,
  CircularProgress,
} from '@mui/material';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';

export default function SuperAdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [forgotMode, setForgotMode] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [resetMsg, setResetMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      if (data.user?.role !== 'SUPER_ADMIN') {
        throw new Error('Access denied. Super Admin account required.');
      }
      router.push('/superadmin/dashboard');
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
        justifyContent: 'center',
        p: 2,
        background: 'linear-gradient(135deg, #1b5e20 0%, #2e7d32 50%, #ad1457 100%)',
      }}
    >
      <Card sx={{ maxWidth: 440, width: '100%', borderRadius: 4, boxShadow: '0 24px 60px rgba(0,0,0,0.25)' }}>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Stack spacing={2.5} alignItems="center" textAlign="center" mb={3}>
            <Avatar sx={{ bgcolor: '#1b5e20', width: 56, height: 56 }}>
              <AdminPanelSettingsIcon fontSize="large" />
            </Avatar>
            <Box>
              <Typography variant="h5" fontWeight={800}>
                Super Admin Console
              </Typography>
              <Typography variant="body2" color="text.secondary" mt={0.5}>
                Sign in to view all theme purchases, revenue, and customer websites.
              </Typography>
            </Box>
          </Stack>

          {error && (
            <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>
              {error}
            </Alert>
          )}
          {resetMsg && (
            <Alert severity="success" sx={{ mb: 2.5, borderRadius: 2 }}>
              {resetMsg}
            </Alert>
          )}

          {forgotMode ? (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setLoading(true);
                setError('');
                setResetMsg('');
                try {
                  const res = await fetch('/api/superadmin/forgot-password', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, newPassword }),
                  });
                  const data = await res.json();
                  if (!res.ok) throw new Error(data.error || 'Reset failed');
                  setResetMsg(data.message || 'Password updated!');
                  setForgotMode(false);
                  setNewPassword('');
                } catch (err: unknown) {
                  setError(err instanceof Error ? err.message : 'Reset failed');
                } finally {
                  setLoading(false);
                }
              }}
            >
              <Stack spacing={2.2}>
                <TextField
                  label="Super Admin Email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  fullWidth
                />
                <TextField
                  label="New Password (min 6 chars)"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  fullWidth
                />
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  disabled={loading}
                  sx={{ bgcolor: '#1b5e20', borderRadius: 2.5, py: 1.3, fontWeight: 800 }}
                >
                  {loading ? 'Updating...' : 'Reset Password'}
                </Button>
                <Button size="small" onClick={() => { setForgotMode(false); setError(''); }}>
                  Back to Sign In
                </Button>
              </Stack>
            </form>
          ) : (
          <form onSubmit={handleSubmit}>
            <Stack spacing={2.2}>
              <TextField
                label="Super Admin Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                fullWidth
              />
              <TextField
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                fullWidth
              />
              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={loading}
                startIcon={loading ? <CircularProgress size={18} color="inherit" /> : undefined}
                sx={{
                  bgcolor: '#1b5e20',
                  borderRadius: 2.5,
                  py: 1.3,
                  fontWeight: 800,
                  '&:hover': { bgcolor: '#144718' },
                }}
              >
                {loading ? 'Signing in...' : 'Sign In to Super Admin'}
              </Button>
              <Button size="small" onClick={() => { setForgotMode(true); setError(''); setResetMsg(''); }}>
                Forgot Password?
              </Button>
            </Stack>
          </form>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
