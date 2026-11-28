'use client';

import React, { useState, use } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  Box,
  Container,
  Typography,
  Button,
  Grid2 as Grid,
  Card,
  CardContent,
  Chip,
  Stack,
  Divider,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { ShowcaseNavbar } from '@/components/marketing/ShowcaseNavbar';
import { ThemeCheckoutDialog } from '@/components/marketing/ThemeCheckoutDialog';
import { getThemeDefinition } from '@/themes/registry';

const SLUG_ALIASES: Record<string, string> = {
  panda: 'panda-theme',
  barbie: 'barbie-theme',
  princess: 'barbie-theme',
};

export default function ThemeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const resolvedSlug = SLUG_ALIASES[slug] || slug;
  const theme = getThemeDefinition(resolvedSlug);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  if (!theme) {
    notFound();
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <ShowcaseNavbar />

      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Button
          component={Link}
          href="/#themes"
          startIcon={<ArrowBackIcon />}
          sx={{ mb: 3 }}
        >
          Back to All Themes
        </Button>

        <Grid container spacing={5}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Card sx={{ overflow: 'hidden' }}>
              <Box
                component="img"
                src={theme.previewImage}
                alt={theme.name}
                sx={{ width: '100%', height: 400, objectFit: 'cover', display: 'block' }}
              />
            </Card>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <Stack spacing={2.5}>
              <Chip label={theme.tagline} color="primary" sx={{ alignSelf: 'flex-start' }} />
              <Typography variant="h3" fontWeight={800}>
                {theme.name}
              </Typography>
              <Typography variant="body1" color="text.secondary">
                {theme.description}
              </Typography>

              <Stack direction="row" spacing={2} alignItems="baseline">
                <Typography variant="h4" color="primary" fontWeight={800}>
                  ₹{theme.priceInr}
                </Typography>
                <Typography variant="h6" color="text.secondary">
                  / ${theme.priceUsd} USD (One-time)
                </Typography>
              </Stack>

              <Divider />

              <Typography variant="h6" fontWeight={700}>
                Included Features
              </Typography>
              <Stack spacing={1.2}>
                {theme.features.map((feat) => (
                  <Stack key={feat} direction="row" spacing={1.2} alignItems="center">
                    <CheckCircleIcon color="success" fontSize="small" />
                    <Typography variant="body2">{feat}</Typography>
                  </Stack>
                ))}
              </Stack>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} pt={2}>
                <Button
                  component={Link}
                  href={`/preview/${theme.slug}`}
                  variant="outlined"
                  size="large"
                  startIcon={<VisibilityIcon />}
                  fullWidth
                >
                  Live Preview
                </Button>
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<ShoppingBagIcon />}
                  onClick={() => setCheckoutOpen(true)}
                  fullWidth
                >
                  Purchase Theme
                </Button>
              </Stack>
            </Stack>
          </Grid>
        </Grid>
      </Container>

      <ThemeCheckoutDialog
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        theme={theme}
      />
    </Box>
  );
}
