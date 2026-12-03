'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Box, Button, Card, CardContent, Container, Stack, Typography } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import DashboardIcon from '@mui/icons-material/Dashboard';
import HomeIcon from '@mui/icons-material/Home';
import { ShowcaseNavbar } from '@/components/marketing/ShowcaseNavbar';
import { MarketingBreadcrumb } from '@/components/marketing/MarketingBreadcrumb';

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId') || searchParams.get('paymentId');

  return (
    <Box sx={{ minHeight: '100dvh', bgcolor: '#fdf8f5' }}>
      <ShowcaseNavbar />
      <MarketingBreadcrumb
        items={[{ label: 'Home', href: '/' }, { label: 'Checkout', href: '/checkout' }, { label: 'Payment Success' }]}
        backHref="/"
        backLabel="Back to Home"
      />
      <Box sx={{ minHeight: 'calc(100dvh - 58px)', display: 'grid', placeItems: 'center', py: { xs: 3, md: 6 }, px: { xs: 2, sm: 3 } }}>
        <Container maxWidth="sm" disableGutters>
          <Card sx={{ borderRadius: 4, boxShadow: '0 14px 40px rgba(46,125,50,0.12)', textAlign: 'center' }}>
            <CardContent sx={{ p: { xs: 3, sm: 5 } }}>
              <Stack spacing={2.5} alignItems="center">
                <CheckCircleIcon sx={{ fontSize: 64, color: '#2e7d32' }} />
                <Typography variant="h4" fontWeight={900} color="#1b5e20">
                  Payment Successful!
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  Your birthday website is ready to customize and share with family and friends.
                </Typography>
                {orderId && (
                  <Box sx={{ px: 2.5, py: 1, borderRadius: 2, bgcolor: '#edf3e8' }}>
                    <Typography variant="caption" color="text.secondary" display="block">Order Reference</Typography>
                    <Typography variant="body2" fontWeight={800} color="#294b35">{orderId}</Typography>
                  </Box>
                )}
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} width="100%" justifyContent="center" pt={1}>
                  <Button
                    component={Link}
                    href="/admin/dashboard"
                    variant="contained"
                    size="large"
                    startIcon={<DashboardIcon />}
                    sx={{ borderRadius: 999, fontWeight: 800, bgcolor: '#2e7d32', '&:hover': { bgcolor: '#1b5e20' } }}
                  >
                    Open Admin Dashboard
                  </Button>
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        </Container>
      </Box>
    </Box>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={null}>
      <SuccessContent />
    </Suspense>
  );
}
