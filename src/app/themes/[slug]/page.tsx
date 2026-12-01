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
  Chip,
  Stack,
  IconButton,
  Divider,
} from '@mui/material';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import ShoppingBagRoundedIcon from '@mui/icons-material/ShoppingBagRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import CelebrationRoundedIcon from '@mui/icons-material/CelebrationRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import LockRoundedIcon from '@mui/icons-material/LockRounded';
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

  const isPrincess = /barbie|princess/i.test(theme.slug);
  const accent = isPrincess ? '#ec4899' : '#16a34a';
  const accentDark = isPrincess ? '#be185d' : '#166534';
  const softAccent = isPrincess ? 'rgba(236,72,153,.10)' : 'rgba(22,163,74,.10)';
  const secondAccent = isPrincess ? '#6c5ce7' : '#3b82f6';

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#fffaf7' }}>
      <ShowcaseNavbar />

      <Box
        sx={{
          borderBottom: '1px solid rgba(236,72,153,.10)',
          background:
            'radial-gradient(circle at 12% 20%, rgba(236,72,153,.10), transparent 24%), radial-gradient(circle at 88% 78%, rgba(108,92,231,.09), transparent 25%), #fffaf7',
        }}
      >
        <Container maxWidth="lg" sx={{ pt: { xs: 3, md: 4 }, pb: { xs: 5, md: 7 } }}>
          <Button
            component={Link}
            href="/theme"
            startIcon={<ArrowBackRoundedIcon />}
            sx={{ mb: { xs: 3, md: 4 }, color: '#7c3aed', fontWeight: 800, px: 0 }}
          >
            Back to all themes
          </Button>

          <Grid container spacing={{ xs: 4, md: 6 }} alignItems="center">
            <Grid size={{ xs: 12, md: 7 }}>
              <Box sx={{ position: 'relative' }}>
                <Box
                  sx={{
                    position: 'absolute',
                    inset: { xs: '-12px -8px 18px 18px', md: '-16px -14px 24px 24px' },
                    borderRadius: '32px',
                    bgcolor: isPrincess ? 'rgba(236,72,153,.08)' : 'rgba(22,163,74,.08)',
                    transform: 'rotate(2deg)',
                  }}
                />
                <Box
                  sx={{
                    position: 'relative',
                    p: 1.25,
                    borderRadius: '28px',
                    bgcolor: '#fff',
                    border: '1px solid rgba(236,72,153,.12)',
                    boxShadow: '0 28px 70px rgba(74,35,90,.14)',
                  }}
                >
                  <Box
                    component="img"
                    src={theme.previewImage}
                    alt={`${theme.name} preview`}
                    sx={{
                      width: '100%',
                      height: { xs: 280, sm: 390, md: 470 },
                      display: 'block',
                      objectFit: 'cover',
                      borderRadius: '20px',
                    }}
                  />
                  <Chip
                    icon={<VisibilityRoundedIcon />}
                    label="Live theme preview"
                    sx={{
                      position: 'absolute',
                      left: { xs: 24, sm: 32 },
                      bottom: { xs: 24, sm: 32 },
                      bgcolor: 'rgba(255,255,255,.94)',
                      color: accentDark,
                      border: `1px solid ${isPrincess ? 'rgba(236,72,153,.18)' : 'rgba(22,163,74,.18)'}`,
                      backdropFilter: 'blur(10px)',
                      height: 38,
                      fontWeight: 800,
                      boxShadow: '0 10px 26px rgba(15,23,42,.12)',
                    }}
                  />
                </Box>
              </Box>
            </Grid>

            <Grid size={{ xs: 12, md: 5 }}>
              <Stack spacing={2.25}>
                <Chip
                  icon={<AutoAwesomeRoundedIcon />}
                  label={isPrincess ? 'Royal fairytale collection' : 'Panda celebration collection'}
                  sx={{
                    alignSelf: 'flex-start',
                    bgcolor: softAccent,
                    color: accentDark,
                    border: `1px solid ${isPrincess ? 'rgba(236,72,153,.16)' : 'rgba(22,163,74,.16)'}`,
                    height: 38,
                    px: 0.5,
                    fontWeight: 800,
                  }}
                />

                <Typography
                  component="h1"
                  sx={{
                    fontFamily: 'var(--font-fredoka), Fredoka, sans-serif',
                    fontWeight: 800,
                    fontSize: { xs: '2.35rem', sm: '3.15rem', md: '3.55rem' },
                    lineHeight: 1.02,
                    letterSpacing: '-0.04em',
                  }}
                >
                  {theme.name}
                </Typography>

                <Typography variant="h6" sx={{ color: accentDark, fontWeight: 800, lineHeight: 1.35 }}>
                  {theme.tagline}
                </Typography>

                <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.8, maxWidth: 560 }}>
                  {theme.description}
                </Typography>

                <Stack direction="row" alignItems="baseline" spacing={1.25} pt={0.5}>
                  <Typography
                    sx={{
                      fontFamily: 'var(--font-fredoka), Fredoka, sans-serif',
                      fontWeight: 800,
                      fontSize: { xs: '2.25rem', md: '2.65rem' },
                      color: accentDark,
                    }}
                  >
                    ₹{theme.priceInr}
                  </Typography>
                  <Typography color="text.secondary" fontWeight={700}>
                    / ${theme.priceUsd} USD
                  </Typography>
                  <Chip label="One-time" size="small" sx={{ bgcolor: '#fff', border: '1px solid var(--border)', fontWeight: 800 }} />
                </Stack>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} pt={1}>
                  <Button
                    component={Link}
                    href={`/preview/${theme.slug}`}
                    variant="outlined"
                    size="large"
                    startIcon={<VisibilityRoundedIcon />}
                    sx={{
                      borderRadius: 99,
                      py: 1.35,
                      borderColor: isPrincess ? '#d8b4fe' : '#86efac',
                      color: isPrincess ? '#7e22ce' : '#166534',
                      flex: 1,
                      fontWeight: 800,
                    }}
                  >
                    Live preview
                  </Button>
                  <Button
                    variant="contained"
                    size="large"
                    endIcon={<ArrowForwardRoundedIcon />}
                    onClick={() => setCheckoutOpen(true)}
                    sx={{
                      borderRadius: 99,
                      py: 1.35,
                      bgcolor: accent,
                      boxShadow: `0 14px 30px ${isPrincess ? 'rgba(236,72,153,.24)' : 'rgba(22,163,74,.20)'}`,
                      flex: 1,
                      fontWeight: 800,
                      '&:hover': { bgcolor: accentDark },
                    }}
                  >
                    Purchase theme
                  </Button>
                </Stack>

                <Stack direction="row" spacing={1} alignItems="center" color="text.secondary">
                  <LockRoundedIcon sx={{ fontSize: 16 }} />
                  <Typography variant="caption" fontWeight={700}>Secure checkout · Instant activation link</Typography>
                </Stack>
              </Stack>
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 8 } }}>
        <Grid container spacing={{ xs: 3, md: 4 }}>
          <Grid size={{ xs: 12, md: 8 }}>
            <Box
              sx={{
                height: '100%',
                bgcolor: '#fff',
                borderRadius: '28px',
                border: '1px solid rgba(236,72,153,.10)',
                boxShadow: '0 20px 50px rgba(74,35,90,.08)',
                p: { xs: 3, sm: 4 },
              }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center" mb={3}>
                <Box
                  sx={{
                    width: 46,
                    height: 46,
                    borderRadius: '14px',
                    bgcolor: softAccent,
                    color: accentDark,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <CelebrationRoundedIcon />
                </Box>
                <Box>
                  <Typography sx={{ fontFamily: 'var(--font-fredoka), Fredoka, sans-serif', fontWeight: 800, fontSize: '1.35rem' }}>
                    Everything included
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Thoughtful details for a complete birthday experience.
                  </Typography>
                </Box>
              </Stack>

              <Grid container spacing={1.5}>
                {theme.features.map((feature) => (
                  <Grid key={feature} size={{ xs: 12, sm: 6 }}>
                    <Stack
                      direction="row"
                      spacing={1.25}
                      alignItems="flex-start"
                      sx={{
                        height: '100%',
                        p: 1.5,
                        borderRadius: '14px',
                        bgcolor: '#fffafc',
                        border: '1px solid rgba(236,72,153,.07)',
                      }}
                    >
                      <CheckCircleRoundedIcon sx={{ color: accent, mt: 0.15, flexShrink: 0 }} fontSize="small" />
                      <Typography variant="body2" sx={{ lineHeight: 1.6, fontWeight: 700 }}>
                        {feature}
                      </Typography>
                    </Stack>
                  </Grid>
                ))}
              </Grid>
            </Box>
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
            <Box
              sx={{
                position: 'relative',
                overflow: 'hidden',
                height: '100%',
                minHeight: 320,
                borderRadius: '28px',
                p: { xs: 3, sm: 3.5 },
                color: '#fff',
                background: isPrincess
                  ? 'linear-gradient(145deg, #ec4899 0%, #6c5ce7 100%)'
                  : 'linear-gradient(145deg, #22c55e 0%, #166534 100%)',
                boxShadow: '0 24px 55px rgba(74,35,90,.16)',
              }}
            >
              <Box
                aria-hidden="true"
                sx={{
                  position: 'absolute',
                  width: 180,
                  height: 180,
                  borderRadius: '50%',
                  right: -70,
                  top: -70,
                  bgcolor: 'rgba(255,255,255,.10)',
                }}
              />
              <Stack spacing={2} sx={{ position: 'relative' }}>
                <Typography sx={{ fontFamily: 'var(--font-fredoka), Fredoka, sans-serif', fontWeight: 800, fontSize: '1.5rem' }}>
                  Make it yours
                </Typography>
                <Typography variant="body2" sx={{ lineHeight: 1.75, opacity: 0.92 }}>
                  Add the birthday star, event details, photos, music, and your favorite memories.
                </Typography>
                <Divider sx={{ borderColor: 'rgba(255,255,255,.20)' }} />
                <Stack spacing={1.25}>
                  {theme.sections.map((section) => (
                    <Stack key={section.id} direction="row" spacing={1} alignItems="flex-start">
                      <CheckCircleRoundedIcon sx={{ fontSize: 18, mt: 0.15 }} />
                      <Box>
                        <Typography variant="body2" fontWeight={900}>{section.title}</Typography>
                        {section.description && (
                          <Typography variant="caption" sx={{ opacity: 0.82, lineHeight: 1.5 }}>
                            {section.description}
                          </Typography>
                        )}
                      </Box>
                    </Stack>
                  ))}
                </Stack>
                <Button
                  variant="contained"
                  onClick={() => setCheckoutOpen(true)}
                  endIcon={<ShoppingBagRoundedIcon />}
                  sx={{
                    mt: 'auto !important',
                    bgcolor: '#fff',
                    color: accentDark,
                    borderRadius: 99,
                    py: 1.25,
                    fontWeight: 900,
                    '&:hover': { bgcolor: '#fffafc' },
                  }}
                >
                  Get this theme
                </Button>
              </Stack>
            </Box>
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
