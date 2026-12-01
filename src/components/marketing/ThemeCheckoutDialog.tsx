'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Stack,
  ToggleButtonGroup,
  ToggleButton,
  Alert,
  Typography,
  CircularProgress,
  Skeleton,
  Box,
  Chip,
} from '@mui/material';
import PaymentIcon from '@mui/icons-material/Payment';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import MailOutlineRoundedIcon from '@mui/icons-material/MailOutlineRounded';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import { ThemeDefinition } from '@/themes/types';

interface Props {
  open: boolean;
  onClose: () => void;
  theme: ThemeDefinition;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export function ThemeCheckoutDialog({ open, onClose, theme }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [kidName, setKidName] = useState('');
  const [kidAge, setKidAge] = useState('1');
  const [provider, setProvider] = useState<'RAZORPAY' | 'STRIPE'>('RAZORPAY');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [liveUrl, setLiveUrl] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setSuccessMsg('');
    setLiveUrl('');
    setLoading(false);
  }, [open, theme.slug]);

  useEffect(() => {
    if (!open || window.Razorpay) return;
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
  }, [open]);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const res = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          themeSlug: theme.slug,
          customerName: name,
          customerEmail: email,
          kidName,
          kidAge: Number(kidAge) || 1,
          provider,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create order');
      }

      if (provider === 'STRIPE' && data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }

      if (provider === 'RAZORPAY') {
        if (data.simulated) {
          // If Razorpay keys are not configured in dev, verify simulated order
          const verifyRes = await fetch('/api/payments/razorpay/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              orderId: data.orderId,
              razorpayOrderId: data.providerOrderId,
              razorpayPaymentId: `sim_pay_${Date.now()}`,
              razorpaySignature: 'simulated',
              simulated: true,
            }),
          });
          const verifyData = await verifyRes.json();
          if (!verifyRes.ok) throw new Error(verifyData.error || 'Verification failed');
          setSuccessMsg(
            `Payment verified! Check ${email} for your activation link, or use your activation token in /admin/activate.`
          );
          setLiveUrl(typeof verifyData.liveUrl === 'string' ? verifyData.liveUrl : '');
          return;
        }

        if (window.Razorpay) {
          const rzp = new window.Razorpay({
            key: data.keyId,
            amount: data.amount,
            currency: data.currency,
            name: 'BirthdayShowcase',
            description: theme.name,
            order_id: data.providerOrderId,
            prefill: { name, email },
            handler: async (response: Record<string, string>) => {
              setLoading(true);
              try {
                const verifyRes = await fetch('/api/payments/razorpay/verify', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    orderId: data.orderId,
                    razorpayOrderId: response.razorpay_order_id,
                    razorpayPaymentId: response.razorpay_payment_id,
                    razorpaySignature: response.razorpay_signature,
                  }),
                });
                const verifyData = await verifyRes.json();
                if (verifyRes.ok) {
                  setSuccessMsg('Payment successful! Your welcome email with activation link has been sent.');
                  setLiveUrl(verifyData.liveUrl || '');
                } else {
                  setError(verifyData.error || 'Payment verification failed');
                }
              } finally {
                setLoading(false);
              }
            },
          });
          rzp.open();
        } else {
          setError('Razorpay SDK not loaded. Please refresh and try again.');
        }
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Checkout failed');
    } finally {
      setLoading(false);
    }
  };

  const isBarbie = /barbie|princess/i.test(theme.slug || theme.name);
  const themeAccent = isBarbie ? '#ec4899' : '#16a34a';
  const themeAccentDark = isBarbie ? '#be185d' : '#166534';
  const themeGradient = isBarbie
    ? 'linear-gradient(135deg, #fdf2f8 0%, #f5f3ff 100%)'
    : 'linear-gradient(135deg, #f0fdf4 0%, #eff6ff 100%)';
  const themeSoftBg = isBarbie ? 'rgba(236,72,153,.10)' : 'rgba(22,163,74,.10)';

  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{ sx: { borderRadius: '28px', overflow: 'hidden', boxShadow: '0 28px 90px rgba(74,35,90,.22)', border: '1px solid rgba(236,72,153,.10)' } }}
    >
      <DialogTitle
        sx={{
          background: themeGradient,
          color: '#ffffff',
          py: 2.5,
          px: 3,
          fontWeight: 800,
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box component="img" src={theme.previewImage} alt="" sx={{ width: 54, height: 54, borderRadius: '14px', objectFit: 'cover', border: '3px solid #fff', boxShadow: '0 8px 20px rgba(74,35,90,.12)' }} />
          <Box>
            <Typography variant="caption" sx={{ color: themeAccentDark, fontWeight: 900, letterSpacing: '0.08em' }}>
              {successMsg ? 'ORDER COMPLETE' : 'CHECKOUT'}
            </Typography>
            <Typography sx={{ color: '#0f172a', fontFamily: 'var(--font-fredoka), Fredoka, sans-serif', fontWeight: 800, fontSize: '1.15rem', lineHeight: 1.2 }}>
              {successMsg ? 'Your website is ready!' : `Purchase ${theme.name}`}
            </Typography>
          </Box>
        </Stack>
      </DialogTitle>
      {successMsg ? (
        <>
          <DialogContent sx={{ p: 4, textAlign: 'center' }}>
            <Stack spacing={2} alignItems="center">
              <Box
                sx={{
                  width: 68,
                  height: 68,
                  borderRadius: '50%',
                  bgcolor: themeSoftBg,
                  color: themeAccent,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 34,
                }}
              >
                {isBarbie ? '👑' : '🐼'}
              </Box>
              <Typography variant="h5" fontWeight={800}>
                Thank You, {name || 'Friend'}!
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 380, lineHeight: 1.6 }}>
                {successMsg}
              </Typography>
              {email && (
                <Typography variant="caption" sx={{ color: themeAccent, fontWeight: 700 }}>
                  Sent to: {email}
                </Typography>
              )}
              {liveUrl && (
                <Button
                  variant="outlined"
                  size="small"
                  component="a"
                  href={liveUrl}
                  target="_blank"
                  rel="noopener"
                  sx={{
                    bgcolor: 'transparent',
                    borderColor: themeAccent,
                    color: themeAccent,
                    borderRadius: 2,
                    px: 3,
                    py: 1,
                    fontWeight: 700,
                    '&:hover': {
                      bgcolor: themeAccent,
                      color: '#ffffff',
                    },
                  }}
                  startIcon={<OpenInNewRoundedIcon />}
                >
                  View Your Live Website
                </Button>
              )}
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3, justifyContent: 'center' }}>
            <Button
              onClick={onClose}
              variant="contained"
              sx={{ bgcolor: themeAccent, borderRadius: 2.5, px: 4, py: 1, fontWeight: 700 }}
            >
              Done
            </Button>
          </DialogActions>
        </>
      ) : (
      <form onSubmit={handleCheckout}>
        <DialogContent sx={{ p: 3, position: 'relative' }}>
          {loading && (
            <Stack
              alignItems="center"
              justifyContent="center"
              spacing={1.5}
              sx={{
                position: 'absolute',
                inset: 0,
                bgcolor: 'rgba(255,255,255,0.88)',
                backdropFilter: 'blur(4px)',
                zIndex: 10,
              }}
            >
              <CircularProgress size={36} />
              <Typography variant="subtitle2" fontWeight={700}>
                Connecting to {provider === 'RAZORPAY' ? 'Razorpay' : 'Stripe'}...
              </Typography>
            </Stack>
          )}
          <Stack spacing={2.25}>
            {error && <Alert severity="error" sx={{ borderRadius: 3 }}>{error}</Alert>}

            <Box>
              <Typography sx={{ fontFamily: 'var(--font-fredoka), Fredoka, sans-serif', fontWeight: 800, fontSize: '1rem', mb: 1.25 }}>Your details</Typography>
              <Stack spacing={1.25}>
                <TextField
                  label="Your Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  fullWidth
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: '14px', bgcolor: '#fff' } }}
                />
                <TextField
                  label="Email Address"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  fullWidth
                  helperText="Login details and your live website link will be sent here."
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: '14px', bgcolor: '#fff' } }}
                />
              </Stack>
            </Box>

            <Box>
              <Typography sx={{ fontFamily: 'var(--font-fredoka), Fredoka, sans-serif', fontWeight: 800, fontSize: '1rem', mb: 1.25 }}>Birthday details</Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25}>
                <TextField
                  label="Birthday Kid's Name"
                  value={kidName}
                  onChange={(e) => setKidName(e.target.value)}
                  required
                  fullWidth
                  helperText={kidName ? `Website path: /${kidName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'kid'}-01/${theme.slug}` : 'Used to create a unique public website URL.'}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: '14px', bgcolor: '#fff' } }}
                />
                <TextField
                  label="Turning Age"
                  type="number"
                  value={kidAge}
                  onChange={(e) => setKidAge(e.target.value)}
                  inputProps={{ min: 1, max: 120 }}
                  sx={{ width: { xs: '100%', sm: 140 }, '& .MuiOutlinedInput-root': { borderRadius: '14px', bgcolor: '#fff' } }}
                />
              </Stack>
            </Box>

            <Box>
              <Typography sx={{ fontFamily: 'var(--font-fredoka), Fredoka, sans-serif', fontWeight: 800, fontSize: '1rem', mb: 1.25 }}>Payment method</Typography>
              <ToggleButtonGroup
                value={provider}
                exclusive
                onChange={(_, val) => val && setProvider(val)}
                fullWidth
                sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.25 }}
              >
                <ToggleButton
                  value="RAZORPAY"
                  sx={{ borderRadius: '14px !important', border: '1px solid #e2e8f0 !important', py: 1.25, textTransform: 'none', '&.Mui-selected': { bgcolor: themeSoftBg, borderColor: `${themeAccent} !important`, color: themeAccentDark } }}
                >
                  <Box textAlign="left"><Typography variant="caption" color="text.secondary" display="block">Razorpay</Typography><Typography variant="body2" fontWeight={900}>₹{theme.priceInr} INR</Typography></Box>
                </ToggleButton>
                <ToggleButton
                  value="STRIPE"
                  sx={{ borderRadius: '14px !important', border: '1px solid #e2e8f0 !important', py: 1.25, textTransform: 'none', '&.Mui-selected': { bgcolor: themeSoftBg, borderColor: `${themeAccent} !important`, color: themeAccentDark } }}
                >
                  <Box textAlign="left"><Typography variant="caption" color="text.secondary" display="block">Stripe</Typography><Typography variant="body2" fontWeight={900}>${theme.priceUsd} USD</Typography></Box>
                </ToggleButton>
              </ToggleButtonGroup>
            </Box>

            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ px: 1.5, py: 1.25, borderRadius: '14px', bgcolor: '#fffaf7', border: '1px solid rgba(236,72,153,.10)' }}>
              <Box>
                <Typography variant="caption" color="text.secondary" display="block">Theme total</Typography>
                <Typography variant="body2" fontWeight={900}>{theme.name}</Typography>
              </Box>
              <Typography sx={{ fontFamily: 'var(--font-fredoka), Fredoka, sans-serif', color: themeAccentDark, fontWeight: 900, fontSize: '1.25rem' }}>
                {provider === 'RAZORPAY' ? `₹${theme.priceInr}` : `$${theme.priceUsd}`}
              </Typography>
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button onClick={onClose} color="inherit" sx={{ borderRadius: 99, px: 2.5 }}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={18} /> : <PaymentIcon />}
            sx={{ borderRadius: 99, px: 3.25, py: 1.25, bgcolor: themeAccent, boxShadow: `0 12px 26px ${isBarbie ? 'rgba(236,72,153,.22)' : 'rgba(22,163,74,.20)'}`, '&:hover': { bgcolor: themeAccentDark } }}
          >
            {loading
              ? 'Processing...'
              : provider === 'RAZORPAY'
              ? `Pay ₹${theme.priceInr}`
              : `Pay $${theme.priceUsd}`}
          </Button>
        </DialogActions>
      </form>
      )}
    </Dialog>
  );
}
