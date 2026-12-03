'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { getThemeDefinition } from '@/themes/registry';
import { ShowcaseNavbar } from '@/components/marketing/ShowcaseNavbar';
import { MarketingBreadcrumb } from '@/components/marketing/MarketingBreadcrumb';

const FEATURES = [
  'Personalized birthday website with custom URL',
  'Online RSVP & Gmail guest invitations',
  'Photo gallery & Google Drive sync',
  'Birthday Wish Wall & interactive Quiz',
  'YouTube Live stream & Instagram hashtag feed',
];

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const slug = searchParams.get('slug') || '';
  const selectedTheme = getThemeDefinition(slug);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [kidName, setKidName] = useState('');
  const [kidAge, setKidAge] = useState('1');
  const [currency, setCurrency] = useState<'USD' | 'INR'>('USD');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedThemeState, setSelectedThemeState] = useState(selectedTheme);

  useEffect(() => {
    if (selectedThemeState) {
      window.sessionStorage.setItem('checkoutThemeSlug', selectedThemeState.slug);
      window.history.replaceState(null, '', '/checkout');
      return;
    }

    const storedSlug = window.sessionStorage.getItem('checkoutThemeSlug');
    if (storedSlug) {
      setSelectedThemeState(getThemeDefinition(storedSlug));
      window.history.replaceState(null, '', '/checkout');
    }
  }, [selectedThemeState]);

  const checkoutTheme = selectedThemeState;
  const themeName = checkoutTheme?.name || 'BirthdayShowcase Premium';
  const amount = currency === 'USD' ? checkoutTheme?.priceUsd || 49 : checkoutTheme?.priceInr || 4999;

  const handlePay = async () => {
    if (!name.trim() || !email.trim() || !kidName.trim()) {
      setError("Please enter your name, email address, and the birthday star's name.");
      return;
    }

    if (!checkoutTheme) {
      setError('Please select a valid theme before continuing.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          themeSlug: checkoutTheme.slug,
          customerName: name.trim(),
          customerEmail: email.trim().toLowerCase(),
          kidName: kidName.trim(),
          kidAge: Number(kidAge) || 1,
          provider: currency === 'USD' ? 'STRIPE' : 'RAZORPAY',
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        router.push(`/payment/failure?reason=${encodeURIComponent(data.error || 'Payment could not be initiated')}`);
        return;
      }
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      router.push(`/payment/success?orderId=${encodeURIComponent(data.orderId || data.id || 'ORD-SUCCESS')}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start checkout.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100dvh', bgcolor: '#fdf8f5' }}>
      <ShowcaseNavbar />
      <MarketingBreadcrumb
        items={[{ label: 'Home', href: '/' }, { label: 'Birthday Themes', href: '/theme' }, ...(checkoutTheme ? [{ label: checkoutTheme.name, href: `/themes/${checkoutTheme.slug}` }] : []), { label: 'Checkout' }]}
        backHref={checkoutTheme ? `/themes/${checkoutTheme.slug}` : '/theme'}
        backLabel="Back to Theme"
      />
      <Box sx={{ py: { xs: 3, md: 6 }, px: { xs: 2, sm: 3 } }}>
        <Container maxWidth="sm" disableGutters>
          <Stack spacing={3}>
            <Card sx={{ borderRadius: 4, boxShadow: '0 14px 40px rgba(91,33,72,0.08)' }}>
              <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
                <Stack spacing={2.5}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
                    <Typography variant="h5" fontWeight={900} color="#5b2148">
                      Checkout
                    </Typography>
                    <Chip label="1-Time Celebration Pass" size="small" sx={{ bgcolor: '#f8ecf4', color: '#ad1457', fontWeight: 800 }} />
                  </Stack>

                  <Typography variant="body2" color="text.secondary">
                    Complete your order to publish your personalized birthday website.
                  </Typography>

                  {error && <Alert severity="error">{error}</Alert>}

                  <Box sx={{ p: 2, borderRadius: 3, bgcolor: '#faf5f8', border: '1px solid #f0dbe7' }}>
                    <Stack spacing={1.5}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" gap={1}>
                        <Box>
                          <Typography fontWeight={800} color="#382344">{themeName}</Typography>
                          <Typography variant="caption" color="text.secondary">Full access • Instant publish</Typography>
                        </Box>
                        <Typography component="div" sx={{ textAlign: 'right' }}>
                          <Typography component="span" variant="h6" fontWeight={900} color="#ad1457">
                            {currency === 'USD' ? `$${checkoutTheme?.priceUsd || 49}` : `₹${checkoutTheme?.priceInr || 4999}`}
                          </Typography>
                          <Typography component="span" variant="body2" fontWeight={800} color="text.secondary">
                            {' / '}{currency === 'USD' ? `₹${checkoutTheme?.priceInr || 4999}` : `$${checkoutTheme?.priceUsd || 49}`}
                          </Typography>
                        </Typography>
                      </Stack>

                      <ToggleButtonGroup
                        value={currency}
                        exclusive
                        onChange={(_, value) => value && setCurrency(value)}
                        fullWidth
                        aria-label="Payment currency"
                        sx={{ '& .MuiToggleButton-root': { borderRadius: '12px !important', py: 0.75, textTransform: 'none', fontWeight: 800 } }}
                      >
                        <ToggleButton value="USD">$49 USD</ToggleButton>
                        <ToggleButton value="INR">₹4,999 INR</ToggleButton>
                      </ToggleButtonGroup>
                    </Stack>
                  </Box>

                  <Divider />

                  <Stack spacing={1.25}>
                    <Typography variant="subtitle2" fontWeight={800} color="#382344">
                      Your details
                    </Typography>
                    <TextField
                      label="Your Full Name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      required
                      fullWidth
                    />
                    <TextField
                      label="Email Address"
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      required
                      fullWidth
                    />
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25}>
                      <TextField
                        label="Birthday Kid's Name"
                        value={kidName}
                        onChange={(event) => setKidName(event.target.value)}
                        required
                        fullWidth
                      />
                      <TextField
                        label="Turning Age"
                        type="number"
                        value={kidAge}
                        onChange={(event) => setKidAge(event.target.value)}
                        inputProps={{ min: 1, max: 120 }}
                        sx={{ width: { xs: '100%', sm: 140 } }}
                      />
                    </Stack>
                  </Stack>

                  <Divider />

                  <Stack spacing={1.2}>
                    <Typography variant="subtitle2" fontWeight={800} color="#382344">
                      What&apos;s included:
                    </Typography>
                    {FEATURES.map((feat) => (
                      <Stack key={feat} direction="row" spacing={1} alignItems="center">
                        <CheckCircleOutlineIcon sx={{ fontSize: 18, color: '#2e7d32', flexShrink: 0 }} />
                        <Typography variant="body2" color="text.secondary">{feat}</Typography>
                      </Stack>
                    ))}
                  </Stack>

                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25}>
                    <Button
                      variant="contained"
                      size="large"
                      fullWidth
                      disabled={loading}
                      onClick={handlePay}
                      startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <LockOutlinedIcon />}
                      sx={{
                        mt: 1,
                        py: 1.5,
                        borderRadius: 999,
                        fontWeight: 800,
                        bgcolor: '#ad1457',
                        '&:hover': { bgcolor: '#880e4f' },
                      }}
                    >
                      {loading ? 'Processing...' : `Pay ${currency === 'USD' ? `$${checkoutTheme?.priceUsd || 49}` : `₹${checkoutTheme?.priceInr || 4999}`} & Publish`}
                    </Button>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<Box sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center' }}><CircularProgress /></Box>}>
      <CheckoutContent />
    </Suspense>
  );
}
