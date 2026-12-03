'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Box, Button, Card, CardContent, Container, Stack, Typography } from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import ReplayIcon from '@mui/icons-material/Replay';
import HomeIcon from '@mui/icons-material/Home';
import { ShowcaseNavbar } from '@/components/marketing/ShowcaseNavbar';
import { MarketingBreadcrumb } from '@/components/marketing/MarketingBreadcrumb';

function FailureContent() {
  const searchParams = useSearchParams();
  const reason = searchParams.get('reason') || 'Your payment was cancelled or could not be completed.';

  return (
    <Box sx={{ minHeight: '100dvh', bgcolor: '#fdf8f5' }}>
      <ShowcaseNavbar />
      <MarketingBreadcrumb
        items={[{ label: 'Home', href: '/' }, { label: 'Checkout', href: '/checkout' }, { label: 'Payment Failed' }]}
        backHref="/checkout"
        backLabel="Back to Checkout"
      />
      <Box sx={{ minHeight: 'calc(100dvh - 58px)', display: 'grid', placeItems: 'center', py: { xs: 3, md: 6 }, px: { xs: 2, sm: 3 } }}>
        <Container maxWidth="sm" disableGutters>
          <Card sx={{ borderRadius: 4, boxShadow: '0 14px 40px rgba(198,40,40,0.1)', textAlign: 'center' }}>
            <CardContent sx={{ p: { xs: 3, sm: 5 } }}>
              <Stack spacing={2.5} alignItems="center">
                <ErrorOutlineIcon sx={{ fontSize: 64, color: '#c62828' }} />
                <Typography variant="h4" fontWeight={900} color="#b71c1c">
                  Payment Failed
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  {reason}
                </Typography>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} width="100%" justifyContent="center" pt={1}>
                  <Button
                    component={Link}
                    href="/checkout"
                    variant="contained"
                    size="large"
                    startIcon={<ReplayIcon />}
                    sx={{ borderRadius: 999, fontWeight: 800, bgcolor: '#ad1457', '&:hover': { bgcolor: '#880e4f' } }}
                  >
                    Try Again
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

export default function PaymentFailurePage() {
  return (
    <Suspense fallback={null}>
      <FailureContent />
    </Suspense>
  );
}
