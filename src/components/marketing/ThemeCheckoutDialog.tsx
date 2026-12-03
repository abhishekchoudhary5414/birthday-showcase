'use client';

import React, { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  LinearProgress,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import PaymentIcon from '@mui/icons-material/Payment';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import ShieldRoundedIcon from '@mui/icons-material/ShieldRounded';
import EmailRoundedIcon from '@mui/icons-material/EmailRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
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
  useEffect(() => {
    if (!open || !theme) return;
    const amount = Math.round((theme.priceInr || 99900) / 100);
    window.location.href = `/checkout?theme=${encodeURIComponent(theme.name)}&slug=${encodeURIComponent(theme.slug)}&amount=${amount}`;
  }, [open, theme]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [kidName, setKidName] = useState('');
  const [kidAge, setKidAge] = useState('1');
  const [provider, setProvider] = useState<'RAZORPAY' | 'STRIPE'>('RAZORPAY');
  const [loading, setLoading] = useState(false);
  const [checkoutStage, setCheckoutStage] = useState<'idle' | 'creating' | 'redirecting' | 'verifying'>('idle');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [liveUrl, setLiveUrl] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setSuccessMsg('');
    setLiveUrl('');
    setLoading(false);
    setCheckoutStage('idle');
  }, [open, theme.slug]);

  useEffect(() => {
    if (!open || window.Razorpay) return;
    const existing = document.querySelector<HTMLScriptElement>('script[data-birthday-razorpay]');
    if (existing) return;
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.dataset.birthdayRazorpay = 'true';
    document.body.appendChild(script);
  }, [open]);

  const waitForRazorpay = async () => {
    for (let attempt = 0; attempt < 20; attempt += 1) {
      if (window.Razorpay) return true;
      await new Promise((resolve) => window.setTimeout(resolve, 100));
    }
    return false;
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);
    setCheckoutStage('creating');

    try {
      const res = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          themeSlug: theme.slug,
          customerName: name.trim(),
          customerEmail: email.trim().toLowerCase(),
          kidName: kidName.trim(),
          kidAge: Number(kidAge) || 1,
          provider,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'We could not start checkout. Please try again.');

      if (provider === 'STRIPE') {
        if (!data.checkoutUrl) throw new Error('Secure Stripe checkout could not be opened.');
        setCheckoutStage('redirecting');
        window.location.assign(data.checkoutUrl);
        return;
      }

      if (data.simulated) {
        setCheckoutStage('verifying');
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
        if (!verifyRes.ok) throw new Error(verifyData.error || 'Payment verification failed.');
        setSuccessMsg(`Payment confirmed. We sent website and activation details to ${email.trim()}.`);
        setLiveUrl(typeof verifyData.liveUrl === 'string' ? verifyData.liveUrl : '');
        return;
      }

      setCheckoutStage('redirecting');
      if (!(await waitForRazorpay()) || !window.Razorpay) {
        throw new Error('The secure payment window could not load. Check your connection and try again.');
      }

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: 'BirthdayShowcase',
        description: theme.name,
        order_id: data.providerOrderId,
        prefill: { name: name.trim(), email: email.trim(), contact: '' },
        theme: { color: themeAccent },
        modal: {
          ondismiss: () => {
            setLoading(false);
            setCheckoutStage('idle');
            setError('Payment was cancelled. No charge was made. You can try again whenever ready.');
          },
        },
        handler: async (response: Record<string, string>) => {
          setLoading(true);
          setCheckoutStage('verifying');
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
            if (!verifyRes.ok) throw new Error(verifyData.error || 'We could not verify the payment.');
            setSuccessMsg(`Payment confirmed. We sent website and activation details to ${email.trim()}.`);
            setLiveUrl(typeof verifyData.liveUrl === 'string' ? verifyData.liveUrl : '');
          } catch (verificationError: unknown) {
            setError(verificationError instanceof Error ? verificationError.message : 'Payment verification failed.');
          } finally {
            setLoading(false);
            setCheckoutStage('idle');
          }
        },
      });
      rzp.open();
      setLoading(false);
      setCheckoutStage('idle');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Checkout could not be completed. Please try again.');
      setLoading(false);
      setCheckoutStage('idle');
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
              spacing={1.25}
              sx={{
                position: 'absolute', inset: 0,
                bgcolor: 'rgba(255,255,255,.94)', backdropFilter: 'blur(5px)', zIndex: 10,
              }}
            >
              <CircularProgress size={38} sx={{ color: themeAccent }} />
              <Typography variant="subtitle1" fontWeight={800}>
                {checkoutStage === 'creating' && 'Preparing your secure checkout…'}
                {checkoutStage === 'redirecting' && `Opening ${provider === 'RAZORPAY' ? 'Razorpay' : 'Stripe'}…`}
                {checkoutStage === 'verifying' && 'Verifying payment securely…'}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Please don&apos;t close this window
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
        <DialogActions sx={{ px: 3, pb: 3, display: 'block' }}>
          <Stack direction="row" spacing={1} alignItems="center" justifyContent="center" mb={1.5}>
            <ShieldRoundedIcon sx={{ fontSize: 16, color: themeAccent }} />
            <Typography variant="caption" color="text.secondary" fontWeight={700}>
              Secure encrypted payment · Instant website activation
            </Typography>
          </Stack>
          <Stack direction="row" justifyContent="flex-end" spacing={1}>
            <Button onClick={onClose} color="inherit" disabled={loading} sx={{ borderRadius: 99, px: 2.5 }}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <PaymentIcon />}
              sx={{ borderRadius: 99, minWidth: 180, px: 3.25, py: 1.25, bgcolor: themeAccent, boxShadow: `0 12px 26px ${isBarbie ? 'rgba(236,72,153,.22)' : 'rgba(22,163,74,.20)'}`, '&:hover': { bgcolor: themeAccentDark } }}
            >
              {loading
                ? checkoutStage === 'verifying' ? 'Verifying…' : 'Processing…'
                : provider === 'RAZORPAY'
                ? `Pay ₹${theme.priceInr}`
                : `Pay $${theme.priceUsd}`}
            </Button>
          </Stack>
        </DialogActions>
      </form>
      )}
    </Dialog>
  );
}
