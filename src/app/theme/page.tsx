'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Box,
  Container,
  Typography,
  Button,
  Grid2 as Grid,
  Card,
  CardContent,
  CardMedia,
  CardActions,
  Chip,
  Stack,
  TextField,
  InputAdornment,
} from '@mui/material';
import CakeIcon from '@mui/icons-material/Cake';
import CelebrationIcon from '@mui/icons-material/Celebration';
import VisibilityIcon from '@mui/icons-material/Visibility';
import SearchIcon from '@mui/icons-material/Search';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { ShowcaseNavbar } from '@/components/marketing/ShowcaseNavbar';
import { getAllThemeDefinitions } from '@/themes/registry';

export default function ThemeCatalogPage() {
  const themes = getAllThemeDefinitions();
  const [search, setSearch] = useState('');

  const filteredThemes = themes.filter((theme) => {
    const query = search.trim().toLowerCase();
    return !query || `${theme.name} ${theme.tagline} ${theme.description}`.toLowerCase().includes(query);
  });

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#fffaf7' }}>
      <ShowcaseNavbar />

      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          py: { xs: 7, md: 9 },
          borderBottom: '1px solid rgba(236,72,153,.10)',
        }}
      >
        <Box
          aria-hidden="true"
          sx={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(circle at 7% 18%, rgba(236,72,153,.10) 0 3px, transparent 4px), radial-gradient(circle at 92% 24%, rgba(108,92,231,.10) 0 4px, transparent 5px), radial-gradient(circle at 82% 88%, rgba(245,158,11,.10) 0 3px, transparent 4px)',
            backgroundSize: '82px 82px, 104px 104px, 68px 68px',
            pointerEvents: 'none',
          }}
        />
        <CelebrationIcon
          aria-hidden="true"
          sx={{ position: 'absolute', top: 48, left: '5%', color: '#ec4899', opacity: 0.10, fontSize: 48, transform: 'rotate(-12deg)' }}
        />

        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <Stack spacing={2} alignItems="center" textAlign="center">
            <Chip
              icon={<CakeIcon />}
              label="Birthday themes"
              sx={{
                bgcolor: '#fff',
                color: '#c026d3',
                border: '1px solid rgba(192,38,211,.18)',
                height: 38,
                px: 0.8,
                fontWeight: 800,
                boxShadow: '0 8px 24px rgba(192,38,211,.08)',
              }}
            />
            <Typography
              component="h1"
              sx={{
                maxWidth: 780,
                fontFamily: 'var(--font-fredoka), Fredoka, sans-serif',
                fontWeight: 800,
                fontSize: { xs: '2.35rem', sm: '3.2rem', md: '4rem' },
                lineHeight: 1.05,
                letterSpacing: '-0.04em',
              }}
            >
              Find a theme that feels
              <Box component="span" sx={{ display: 'block', color: '#ec4899' }}>
                perfectly theirs
              </Box>
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 610, lineHeight: 1.75 }}>
              Preview every design, personalize the celebration, and create a birthday website everyone will remember.
            </Typography>

            <TextField
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search birthday themes"
              aria-label="Search birthday themes"
              sx={{
                mt: 1,
                width: { xs: '100%', sm: 460 },
                '& .MuiOutlinedInput-root': {
                  bgcolor: '#fff',
                  borderRadius: 99,
                  boxShadow: '0 12px 32px rgba(74,35,90,.08)',
                },
              }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: '#ec4899' }} />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Stack>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: { xs: 7, md: 9 } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={4}>
          <Typography
            sx={{
              fontFamily: 'var(--font-fredoka), Fredoka, sans-serif',
              fontWeight: 800,
              fontSize: { xs: '1.5rem', md: '1.75rem' },
            }}
          >
            Available themes
          </Typography>
          <Chip
            label={`${filteredThemes.length} ${filteredThemes.length === 1 ? 'theme' : 'themes'}`}
            sx={{ bgcolor: '#fff', border: '1px solid rgba(236,72,153,.12)', fontWeight: 800 }}
          />
        </Stack>

        {filteredThemes.length === 0 ? (
          <Box
            sx={{
              textAlign: 'center',
              py: 8,
              px: 3,
              bgcolor: '#fff',
              borderRadius: '28px',
              border: '1px solid rgba(236,72,153,.12)',
            }}
          >
            <Typography sx={{ fontFamily: 'var(--font-fredoka), Fredoka, sans-serif', fontWeight: 800, fontSize: '1.25rem' }}>
              No themes found
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={1}>
              Try searching with “panda” or “princess”.
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={{ xs: 3, md: 4 }}>
            {filteredThemes.map((theme, index) => (
              <Grid key={theme.id} size={{ xs: 12, md: 6 }}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                    borderRadius: '28px',
                    border: '1px solid rgba(236,72,153,.12)',
                    bgcolor: '#fff',
                    boxShadow: '0 22px 55px rgba(74,35,90,.11)',
                    transition: 'transform .25s ease, box-shadow .25s ease',
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: '0 28px 65px rgba(74,35,90,.16)',
                    },
                  }}
                >
                  <Box sx={{ p: 1.25, pb: 0 }}>
                    <CardMedia
                      component="img"
                      height="270"
                      image={theme.previewImage}
                      alt={theme.name}
                      sx={{ borderRadius: '20px', objectFit: 'cover', aspectRatio: '16 / 9' }}
                    />
                  </Box>
                  <CardContent sx={{ flexGrow: 1, px: { xs: 2.5, sm: 3.25 }, pt: 3, pb: 2 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2} mb={1.5}>
                      <Typography
                        sx={{
                          fontFamily: 'var(--font-fredoka), Fredoka, sans-serif',
                          fontWeight: 800,
                          fontSize: { xs: '1.35rem', md: '1.55rem' },
                          lineHeight: 1.15,
                        }}
                      >
                        {theme.name}
                      </Typography>
                      <Chip
                        label={`$${theme.priceUsd}`}
                        sx={{
                          bgcolor: index === 0 ? '#ec4899' : '#6c5ce7',
                          color: '#fff',
                          fontWeight: 800,
                          flexShrink: 0,
                        }}
                      />
                    </Stack>
                    <Typography variant="body2" color="text.secondary" mb={2.5} lineHeight={1.75}>
                      {theme.description}
                    </Typography>
                    <Stack spacing={1.1}>
                      {theme.features.slice(0, 4).map((feature) => (
                        <Stack key={feature} direction="row" spacing={1} alignItems="flex-start">
                          <CheckCircleIcon
                            sx={{ color: index === 0 ? '#ec4899' : '#8b5cf6', mt: 0.15 }}
                            fontSize="small"
                          />
                          <Typography variant="body2" lineHeight={1.55}>{feature}</Typography>
                        </Stack>
                      ))}
                    </Stack>
                  </CardContent>
                  <CardActions sx={{ px: { xs: 2.5, sm: 3.25 }, pb: 3, gap: 1.25 }}>
                    <Button
                      component={Link}
                      href={`/preview/${theme.slug}`}
                      variant="outlined"
                      startIcon={<VisibilityIcon />}
                      fullWidth
                      sx={{ borderRadius: 99, py: 1.15, borderColor: '#d8b4fe', color: '#7e22ce' }}
                    >
                      View demo
                    </Button>
                    <Button
                      component={Link}
                      href={`/themes/${theme.slug}`}
                      variant="contained"
                      startIcon={<ShoppingBagIcon />}
                      fullWidth
                      sx={{
                        borderRadius: 99,
                        py: 1.15,
                        bgcolor: '#ec4899',
                        boxShadow: '0 12px 26px rgba(236,72,153,.22)',
                        '&:hover': { bgcolor: '#db2777' },
                      }}
                    >
                      Customize
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Container>

      <Box
        component="footer"
        sx={{
          position: 'relative',
          overflow: 'hidden',
          bgcolor: '#16162a',
          color: '#fff',
          borderTop: '1px solid rgba(236,72,153,.20)',
        }}
      >
        <Box
          aria-hidden="true"
          sx={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(circle at 12% 30%, rgba(236,72,153,.16), transparent 22%), radial-gradient(circle at 88% 70%, rgba(108,92,231,.18), transparent 24%)',
            pointerEvents: 'none',
          }}
        />
        <CelebrationIcon
          aria-hidden="true"
          sx={{ position: 'absolute', left: '4%', bottom: 42, color: '#ec4899', opacity: 0.16, fontSize: 48, transform: 'rotate(-12deg)' }}
        />

        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <Box
            sx={{
              py: { xs: 7, md: 8 },
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1.45fr .75fr .75fr' },
              gap: { xs: 5, md: 8 },
              alignItems: 'start',
            }}
          >
            <Box>
              <Stack direction="row" spacing={1.25} alignItems="center" mb={2.5}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: '16px',
                    display: 'grid',
                    placeItems: 'center',
                    bgcolor: '#ec4899',
                    color: '#fff',
                    boxShadow: '0 12px 28px rgba(236,72,153,.28)',
                  }}
                >
                  <CakeIcon />
                </Box>
                <Typography
                  sx={{
                    fontFamily: 'var(--font-fredoka), Fredoka, sans-serif',
                    fontWeight: 800,
                    fontSize: '1.25rem',
                    lineHeight: 1.1,
                  }}
                >
                  BirthdayShowcase
                </Typography>
              </Stack>

              <Typography sx={{ maxWidth: 430, color: 'rgba(255,255,255,.68)', lineHeight: 1.75, mb: 3 }}>
                Create a beautiful birthday website filled with photos, memories, wishes, RSVPs, and unforgettable moments.
              </Typography>

              <Button
                component={Link}
                href="/theme"
                variant="contained"
                size="large"
                startIcon={<CelebrationIcon />}
                sx={{
                  borderRadius: 99,
                  px: 3,
                  py: 1.25,
                  bgcolor: '#ec4899',
                  boxShadow: '0 14px 32px rgba(236,72,153,.24)',
                  '&:hover': { bgcolor: '#db2777' },
                }}
              >
                Find a birthday theme
              </Button>
            </Box>

            <Stack spacing={1.5}>
              <Typography sx={{ fontFamily: 'var(--font-fredoka), Fredoka, sans-serif', fontWeight: 800, mb: 0.5 }}>
                Explore
              </Typography>
              {[
                ['Themes', '/theme'],
                ['Features', '/#features'],
                ['How it works', '/#how-it-works'],
              ].map(([label, href]) => (
                <Link key={href} href={href} style={{ color: 'rgba(255,255,255,.68)', fontSize: '0.9rem', fontWeight: 600 }}>
                  {label}
                </Link>
              ))}
            </Stack>

            <Stack spacing={1.5}>
              <Typography sx={{ fontFamily: 'var(--font-fredoka), Fredoka, sans-serif', fontWeight: 800, mb: 0.5 }}>
                Support
              </Typography>
              {[
                ['FAQ', '/#faq'],
                ['Live demo', '/preview/panda-theme'],
                ['Admin login', '/admin/login'],
              ].map(([label, href]) => (
                <Link key={href} href={href} style={{ color: 'rgba(255,255,255,.68)', fontSize: '0.9rem', fontWeight: 600 }}>
                  {label}
                </Link>
              ))}
            </Stack>
          </Box>

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            justifyContent="space-between"
            alignItems={{ xs: 'center', sm: 'center' }}
            sx={{
              py: 2.5,
              borderTop: '1px solid rgba(255,255,255,.10)',
              textAlign: { xs: 'center', sm: 'left' },
            }}
          >
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,.52)', letterSpacing: '0.02em' }}>
              © {new Date().getFullYear()} BirthdayShowcase. All rights reserved.
            </Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,.52)' }}>
              Made for families, birthdays & unforgettable moments
            </Typography>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
}
