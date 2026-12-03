'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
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
  Typography,
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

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
  const themeName = searchParams.get('theme') || 'BirthdayShowcase Premium';
  const amount = searchParams.get('amount') || '999';
  const websiteId = searchParams.get('websiteId') || '';

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePay = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          websiteId: websiteId || undefined,
          amount: Number(amount) || 999,
          theme: themeName,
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
    <Box sx={{ minHeight: '100dvh', bgcolor: '#fdf8f5', py: { xs: 3, md: 6 }, px: { xs: 2, sm: 3 } }}>
      <Container maxWidth="sm" disableGutters>
        <Stack spacing={3}>
          <Button
            component={Link}
            href="/"
            startIcon={<ArrowBackIcon />}
            sx={{ alignSelf: 'flex-start', color: '#5b2148', fontWeight: 700 }}
          >
            Back to Home
          </Button>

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
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography fontWeight={800} color="#382344">{themeName}</Typography>
                      <Typography variant="caption" color="text.secondary">Full access • Instant publish</Typography>
                    </Box>
                    <Typography variant="h6" fontWeight={900} color="#ad1457">
                      ₹{amount}
                    </Typography>
                  </Stack>
                </Box>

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
                  {loading ? 'Processing...' : `Pay ₹${amount} & Publish`}
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      </Container>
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
