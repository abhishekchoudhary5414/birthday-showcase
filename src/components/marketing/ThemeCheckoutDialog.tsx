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
} from '@mui/material';
import PaymentIcon from '@mui/icons-material/Payment';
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
  const themeAccent = isBarbie ? '#d81b60' : '#2e7d32';
  const themeGradient = isBarbie
    ? 'linear-gradient(135deg, #ad1457 0%, #d81b60 100%)'
    : 'linear-gradient(135deg, #1b5e20 0%, #2e7d32 100%)';
  const themeSoftBg = isBarbie ? 'rgba(216, 27, 96, 0.12)' : 'rgba(46, 125, 50, 0.12)';

  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{ sx: { borderRadius: 4, overflow: 'hidden' } }}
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
        {successMsg ? 'Payment Successful!' : `Purchase ${theme.name}`}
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
          <Stack spacing={2.5}>
            {error && <Alert severity="error" sx={{ borderRadius: 2 }}>{error}</Alert>}
            {successMsg && <Alert severity="success" sx={{ borderRadius: 2 }}>{successMsg}</Alert>}

            <TextField
              label="Your Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              fullWidth
            />
            <TextField
              label="Email Address (for Admin Access)"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              fullWidth
              helperText="Your login credentials and live website URL will be sent here."
            />
            <Stack direction="row" spacing={2}>
              <TextField
                label="Birthday Kid's Name"
                value={kidName}
                onChange={(e) => setKidName(e.target.value)}
                required
                fullWidth
                helperText="Used for your website URL (e.g. /aarav-01/panda-theme)"
              />
              <TextField
                label="Turning Age"
                type="number"
                value={kidAge}
                onChange={(e) => setKidAge(e.target.value)}
                sx={{ width: 140 }}
              />
            </Stack>

            <Stack spacing={1}>
              <Typography variant="subtitle2">Select Payment Gateway</Typography>
              <ToggleButtonGroup
                value={provider}
                exclusive
                onChange={(_, val) => val && setProvider(val)}
                fullWidth
              >
                <ToggleButton value="RAZORPAY">
                  Razorpay (₹{theme.priceInr} INR)
                </ToggleButton>
                <ToggleButton value="STRIPE">
                  Stripe (${theme.priceUsd} USD)
                </ToggleButton>
              </ToggleButtonGroup>
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={onClose} color="inherit">
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={18} /> : <PaymentIcon />}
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
