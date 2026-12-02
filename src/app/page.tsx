import React from 'react';
import Link from 'next/link';
import { MarketingFloatingWidgets } from '@/components/marketing/MarketingFloatingWidgets';
import { ContactEnquirySection } from '@/components/marketing/ContactEnquirySection';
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
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Avatar,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import PublicIcon from '@mui/icons-material/Public';
import CakeIcon from '@mui/icons-material/Cake';
import CardGiftcardIcon from '@mui/icons-material/CardGiftcard';
import CelebrationIcon from '@mui/icons-material/Celebration';
import { ShowcaseNavbar } from '@/components/marketing/ShowcaseNavbar';
import { getAllThemeDefinitions } from '@/themes/registry';

export default function ShowcaseHomePage() {
  const themes = getAllThemeDefinitions();

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <ShowcaseNavbar />

      {/* Birthday-themed Hero Section */}
      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          minHeight: { xs: 'auto', md: 'calc(100vh - 96px)' },
          display: 'flex',
          alignItems: 'center',
          py: { xs: 7, md: 5 },
          background:
            'radial-gradient(circle at 50% 42%, rgba(255,255,255,.98) 0 14%, transparent 34%), linear-gradient(125deg, #fff1f7 0%, #f7efff 48%, #fff7ed 100%)',
          borderBottom: '1px solid rgba(236, 72, 153, 0.12)',
        }}
      >
        {/* Soft aurora background */}
        <Box
          aria-hidden="true"
          sx={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(circle at 12% 38%, rgba(244,114,182,.22), transparent 24%), radial-gradient(circle at 82% 20%, rgba(167,139,250,.20), transparent 26%), radial-gradient(circle at 72% 88%, rgba(252,211,77,.14), transparent 22%), linear-gradient(90deg, rgba(255,255,255,.48), transparent 50%, rgba(255,255,255,.32))',
            pointerEvents: 'none',
          }}
        />

        {/* Ambient rings */}
        {[
          { left: '-100px', top: '-90px', size: 300, color: 'rgba(244,114,182,.16)' },
          { right: '-120px', bottom: '-140px', size: 380, color: 'rgba(167,139,250,.15)' },
          { right: '22%', top: '-170px', size: 260, color: 'rgba(252,211,77,.11)' },
        ].map((ring, index) => (
          <Box
            key={index}
            aria-hidden="true"
            sx={{ position: 'absolute', left: ring.left, right: ring.right, top: ring.top, bottom: ring.bottom, width: ring.size, height: ring.size, borderRadius: '50%', border: `1px solid ${ring.color}`, boxShadow: 'inset 0 0 0 30px rgba(255,255,255,.14), inset 0 0 0 58px rgba(255,255,255,.10)', display: { xs: 'none', md: 'block' }, pointerEvents: 'none' }}
          />
        ))}

        {/* Birthday balloons */}
        {[
          { left: '1.5%', top: '19%', color: '#ec4899', size: 58, rotate: '-10deg', delay: '0s' },
          { left: '5.5%', top: '43%', color: '#f59e0b', size: 48, rotate: '8deg', delay: '-1.4s' },
          { right: '2.5%', top: '10%', color: '#8b5cf6', size: 64, rotate: '12deg', delay: '-2.1s' },
          { right: '5.5%', bottom: '18%', color: '#38bdf8', size: 52, rotate: '-7deg', delay: '-0.8s' },
        ].map((balloon, index) => (
          <Box
            key={index}
            aria-hidden="true"
            sx={{
              position: 'absolute',
              left: balloon.left,
              right: balloon.right,
              top: balloon.top,
              bottom: balloon.bottom,
              width: balloon.size,
              height: balloon.size * 1.18,
              pointerEvents: 'none',
              transform: `rotate(${balloon.rotate})`,
              animation: `heroBalloonFloat 4.8s ease-in-out ${balloon.delay} infinite`,
              '@keyframes heroBalloonFloat': {
                '0%, 100%': { marginTop: 0 },
                '50%': { marginTop: -12 },
              },
              display: { xs: 'none', lg: 'block' },
              zIndex: 0,
            }}
          >
            <Box
              sx={{
                width: '100%',
                height: balloon.size,
                borderRadius: '50% 50% 46% 46%',
                bgcolor: balloon.color,
                background: `linear-gradient(145deg, rgba(255,255,255,.82) 0%, ${balloon.color} 58%, ${balloon.color} 100%)`,
                boxShadow: `inset -12px -14px 20px rgba(89,45,112,.10), inset 8px 8px 14px rgba(255,255,255,.65), 0 18px 34px ${balloon.color}38`,
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  left: '50%',
                  bottom: balloon.size * 0.9,
                  width: 10,
                  height: 10,
                  bgcolor: balloon.color,
                  transform: 'translateX(-50%) rotate(45deg)',
                  borderRadius: '1px 4px 2px 4px',
                },
              }}
            />
            <Box
              sx={{
                width: 1.5,
                height: balloon.size * 0.75,
                mx: 'auto',
                mt: 0.3,
                bgcolor: 'rgba(100,116,139,.32)',
                borderRadius: 99,
              }}
            />
          </Box>
        ))}

        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <Grid container spacing={{ xs: 5, md: 7 }} alignItems="center">
            <Grid size={{ xs: 12, md: 6 }}>
              <Stack spacing={3} alignItems={{ xs: 'center', md: 'flex-start' }} textAlign={{ xs: 'center', md: 'left' }}>
                <Chip
                  icon={<AutoAwesomeIcon />}
                  label="Birthday websites, made personal"
                  sx={{
                    bgcolor: 'rgba(255,255,255,.82)',
                    color: '#9333ea',
                    border: '1px solid rgba(147,51,234,.14)',
                    height: 40,
                    px: 1,
                    fontWeight: 900,
                    boxShadow: '0 12px 30px rgba(147,51,234,.08)',
                  }}
                />

                <Typography
                  component="h1"
                  sx={{
                    maxWidth: 620,
                    fontFamily: 'var(--font-fredoka), Fredoka, sans-serif',
                    fontWeight: 800,
                    letterSpacing: '-0.045em',
                    lineHeight: 1.02,
                    fontSize: { xs: '2.65rem', sm: '3.8rem', md: '4.35rem' },
                  }}
                >
                  Celebrate their
                  <Box component="span" sx={{ display: 'block', color: '#ec4899' }}>
                    one big, beautiful day.
                  </Box>
                </Typography>

                <Typography
                  sx={{
                    maxWidth: 560,
                    color: 'text.secondary',
                    fontSize: { xs: '1rem', md: '1.12rem' },
                    lineHeight: 1.75,
                  }}
                >
                  Build a one-of-a-kind celebration website for photos, wishes, RSVPs, gifts, music, and unforgettable moments—ready to personalize and share in minutes.
                </Typography>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} pt={0.5} width={{ xs: '100%', sm: 'auto' }}>
                  <Button
                    component={Link}
                    href="/theme"
                    variant="contained"
                    size="large"
                    startIcon={<CelebrationIcon />}
                    sx={{
                      minWidth: 190,
                      borderRadius: 99,
                      px: 3,
                      py: 1.35,
                      bgcolor: '#ec4899',
                      boxShadow: '0 14px 30px rgba(236,72,153,.24)',
                      '&:hover': { bgcolor: '#db2777', boxShadow: '0 16px 34px rgba(236,72,153,.30)' },
                    }}
                  >
                    Explore Themes
                  </Button>
                  <Button
                    component={Link}
                    href="/preview/panda-theme"
                    variant="outlined"
                    size="large"
                    startIcon={<VisibilityIcon />}
                    sx={{
                      minWidth: 180,
                      borderRadius: 99,
                      px: 3,
                      py: 1.35,
                      borderColor: '#d8b4fe',
                      color: '#7e22ce',
                      bgcolor: 'rgba(255,255,255,.72)',
                      '&:hover': { borderColor: '#c084fc', bgcolor: '#faf5ff' },
                    }}
                  >
                    View a Demo
                  </Button>
                </Stack>

                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={{ xs: 1, sm: 1.25 }}
                  alignItems={{ xs: 'center', md: 'flex-start' }}
                  pt={0.25}
                >
                  {[
                    ['Instant setup', CelebrationIcon],
                    ['One-time purchase', PublicIcon],
                    ['Easy to share', MailOutlineIcon],
                  ].map(([label, Icon]) => (
                    <Stack
                      key={String(label)}
                      direction="row"
                      spacing={0.75}
                      alignItems="center"
                      sx={{ px: 1.25, py: 0.75, borderRadius: 99, bgcolor: 'rgba(255,255,255,.78)', border: '1px solid rgba(108,92,231,.10)' }}
                    >
                      {React.createElement(Icon as React.ElementType, { sx: { fontSize: 17, color: '#ec4899' } })}
                      <Typography variant="caption" fontWeight={800} color="text.secondary">{String(label)}</Typography>
                    </Stack>
                  ))}
                </Stack>

                <Stack direction="row" spacing={1.25} alignItems="center" pt={0.25}>
                  <Avatar sx={{ width: 38, height: 38, bgcolor: '#fce7f3', border: '3px solid #fff', fontSize: '1.05rem' }}>🎂</Avatar>
                  <Box textAlign="left">
                    <Typography variant="caption" fontWeight={900} display="block">Made for real celebrations</Typography>
                    <Typography variant="caption" color="text.secondary">Families · Guests · Photos · Wishes</Typography>
                  </Box>
                </Stack>
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <Box sx={{ position: 'relative', maxWidth: 520, mx: 'auto', height: { xs: 390, sm: 470, md: 500 } }}>
                {/* Back sparkle card */}
                <Box
                  sx={{
                    position: 'absolute',
                    top: 12,
                    right: 22,
                    width: { xs: 210, sm: 280 },
                    height: { xs: 250, sm: 330 },
                    borderRadius: '160px 160px 28px 28px',
                    bgcolor: '#fdf2f8',
                    border: '1px solid rgba(236,72,153,.12)',
                    transform: 'rotate(5deg)',
                  }}
                />

                {/* Princess invitation */}
                <Card
                  sx={{
                    position: 'absolute',
                    top: { xs: 18, sm: 28 },
                    left: { xs: 12, sm: 34 },
                    zIndex: 2,
                    width: { xs: '56%', sm: 295 },
                    height: { xs: 330, sm: 410 },
                    borderRadius: '150px 150px 24px 24px',
                    p: 1,
                    bgcolor: '#fff',
                    boxShadow: '0 24px 60px rgba(74,35,90,.16)',
                    transform: 'rotate(-3deg)',
                  }}
                >
                  <Box
                    component="img"
                    src="/princess-cake.jpg"
                    alt="Magical birthday cake"
                    sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', borderRadius: '142px 142px 18px 18px' }}
                  />
                  <Box
                    sx={{
                      position: 'absolute',
                      left: '50%',
                      bottom: { xs: 18, sm: 25 },
                      transform: 'translateX(-50%)',
                      width: '78%',
                      borderRadius: 99,
                      bgcolor: 'rgba(255,255,255,.92)',
                      backdropFilter: 'blur(8px)',
                      textAlign: 'center',
                      py: 1,
                      boxShadow: '0 8px 24px rgba(0,0,0,.10)',
                    }}
                  >
                    <Typography sx={{ fontFamily: 'var(--font-fredoka), Fredoka, sans-serif', fontWeight: 800, color: '#7e22ce', fontSize: { xs: '.8rem', sm: '1rem' } }}>
                      Happy Birthday!
                    </Typography>
                  </Box>
                </Card>

                {/* Panda theme preview */}
                <Card
                  sx={{
                    position: 'absolute',
                    zIndex: 3,
                    right: { xs: 4, sm: 0 },
                    bottom: { xs: 18, sm: 16 },
                    width: { xs: 142, sm: 205 },
                    height: { xs: 112, sm: 150 },
                    borderRadius: 4,
                    p: 0.75,
                    bgcolor: '#fff',
                    boxShadow: '0 18px 44px rgba(47,55,89,.16)',
                    transform: 'rotate(4deg)',
                  }}
                >
                  <Box
                    component="img"
                    src="/themes/panda/images/card-bg-panda.png"
                    alt="Panda birthday theme"
                    sx={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 3, display: 'block' }}
                  />
                </Card>

                {/* Castle detail */}
                <Card
                  sx={{
                    position: 'absolute',
                    zIndex: 4,
                    right: { xs: 18, sm: 28 },
                    top: { xs: 58, sm: 72 },
                    width: { xs: 118, sm: 150 },
                    height: { xs: 118, sm: 150 },
                    overflow: 'hidden',
                    borderRadius: '50%',
                    border: '8px solid #fff',
                    boxShadow: '0 16px 38px rgba(74,35,90,.14)',
                  }}
                >
                  <Box
                    component="img"
                    src="/fairy-castle.jpg"
                    alt="Fairy castle birthday setting"
                    sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                </Card>

                {/* Celebration badge */}
                <Box
                  sx={{
                    position: 'absolute',
                    zIndex: 5,
                    left: { xs: 4, sm: 0 },
                    bottom: { xs: 0, sm: 38 },
                    width: { xs: 78, sm: 92 },
                    height: { xs: 78, sm: 92 },
                    borderRadius: '50%',
                    bgcolor: '#6c5ce7',
                    color: '#fff',
                    display: 'grid',
                    placeItems: 'center',
                    textAlign: 'center',
                    boxShadow: '0 14px 30px rgba(108,92,231,.28)',
                    border: '5px solid #fff',
                    transform: 'rotate(-8deg)',
                  }}
                >
                  <Box>
                    <CakeIcon sx={{ fontSize: { xs: 20, sm: 24 } }} />
                    <Typography fontWeight={900} lineHeight={1} fontSize={{ xs: '0.58rem', sm: '0.68rem' }}>
                      LET'S PARTY
                    </Typography>
                  </Box>
                </Box>

                {/* RSVP activity card */}
                <Card
                  sx={{ position: 'absolute', zIndex: 6, left: { xs: 132, sm: 190 }, bottom: { xs: 118, sm: 128 }, width: { xs: 128, sm: 178 }, p: 1.1, borderRadius: 3, bgcolor: 'rgba(255,255,255,.96)', boxShadow: '0 14px 38px rgba(74,35,90,.13)', transform: 'rotate(-2deg)' }}
                >
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Box sx={{ width: 34, height: 34, borderRadius: '50%', bgcolor: '#ec4899', color: '#fff', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                      <MailOutlineIcon sx={{ fontSize: 18 }} />
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary" display="block">RSVP update</Typography>
                      <Typography variant="caption" fontWeight={900}>12 friends are coming 🎉</Typography>
                    </Box>
                  </Stack>
                </Card>

                {/* Wishes preview card */}
                <Card
                  sx={{ position: 'absolute', zIndex: 5, right: { xs: 0, sm: 4 }, bottom: { xs: 142, sm: 178 }, width: { xs: 118, sm: 150 }, p: 1.25, borderRadius: 3, bgcolor: '#fff', boxShadow: '0 14px 38px rgba(74,35,90,.12)', transform: 'rotate(5deg)' }}
                >
                  <Stack direction="row" spacing={0.75} mb={0.75}>
                    {['A', 'M', 'R'].map((initial, index) => (
                      <Avatar key={initial} sx={{ width: 24, height: 24, ml: index ? '-7px' : 0, fontSize: '0.65rem', bgcolor: ['#ec4899', '#8b5cf6', '#f59e0b'][index], border: '2px solid #fff' }}>{initial}</Avatar>
                    ))}
                  </Stack>
                  <Typography variant="caption" fontWeight={900} display="block">Sweet wishes</Typography>
                  <Typography sx={{ fontSize: '0.65rem', color: 'text.secondary', lineHeight: 1.35, mt: 0.25 }}>“Have the happiest day!”</Typography>
                </Card>

                {/* Countdown card */}
                <Card
                  sx={{
                    position: 'absolute',
                    zIndex: 7,
                    left: { xs: 18, sm: 8 },
                    top: { xs: 6, sm: 16 },
                    width: { xs: 118, sm: 150 },
                    p: 1.15,
                    borderRadius: 3,
                    bgcolor: 'rgba(255,255,255,.96)',
                    border: '1px solid rgba(236,72,153,.10)',
                    boxShadow: '0 16px 38px rgba(74,35,90,.13)',
                    transform: 'rotate(-5deg)',
                  }}
                >
                  <Typography variant="caption" color="text.secondary" fontWeight={800} display="block" textAlign="center">
                    COUNTDOWN
                  </Typography>
                  <Stack direction="row" justifyContent="space-between" mt={0.75}>
                    {[
                      ['12', 'DAYS'],
                      ['08', 'HRS'],
                      ['42', 'MIN'],
                    ].map(([value, label]) => (
                      <Box key={label} textAlign="center">
                        <Typography sx={{ width: 30, height: 30, borderRadius: '9px', bgcolor: '#fdf2f8', color: '#db2777', display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: '0.78rem' }}>
                          {value}
                        </Typography>
                        <Typography sx={{ fontSize: '0.48rem', fontWeight: 900, color: 'text.secondary', mt: 0.35 }}>{label}</Typography>
                      </Box>
                    ))}
                  </Stack>
                </Card>

                {/* Music card */}
                <Card
                  sx={{
                    position: 'absolute',
                    zIndex: 8,
                    right: { xs: 2, sm: 14 },
                    bottom: { xs: 4, sm: 12 },
                    width: { xs: 132, sm: 166 },
                    p: 1,
                    borderRadius: 99,
                    bgcolor: 'rgba(255,255,255,.96)',
                    boxShadow: '0 14px 36px rgba(74,35,90,.15)',
                  }}
                >
                  <Stack direction="row" alignItems="center" spacing={0.75}>
                    <Box sx={{ width: 34, height: 34, borderRadius: '50%', bgcolor: '#6c5ce7', color: '#fff', display: 'grid', placeItems: 'center', flexShrink: 0 }}>♪</Box>
                    <Box minWidth={0}>
                      <Typography variant="caption" fontWeight={900} display="block" noWrap>Birthday song</Typography>
                      <Box sx={{ width: { xs: 62, sm: 82 }, height: 4, borderRadius: 99, bgcolor: '#ede9fe', mt: 0.5 }}><Box sx={{ width: '68%', height: '100%', borderRadius: 99, bgcolor: '#ec4899' }} /></Box>
                    </Box>
                  </Stack>
                </Card>

                {/* Memory stack */}
                <Card
                  sx={{
                    position: 'absolute',
                    zIndex: 8,
                    left: { xs: 4, sm: 28 },
                    bottom: { xs: 62, sm: 82 },
                    width: { xs: 96, sm: 118 },
                    height: { xs: 82, sm: 96 },
                    p: 0.75,
                    borderRadius: 3,
                    bgcolor: '#fff',
                    boxShadow: '0 14px 36px rgba(74,35,90,.15)',
                    transform: 'rotate(6deg)',
                  }}
                >
                  <Box component="img" src="/themes/barbie/princess-cake.jpg" alt="Birthday memory" sx={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 2 }} />
                </Card>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Featured Themes */}
      <Box
        id="themes"
        sx={{
          position: 'relative',
          overflow: 'hidden',
          bgcolor: '#fffaf7',
          py: { xs: 8, md: 10 },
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
        <AutoAwesomeIcon
          aria-hidden="true"
          sx={{ position: 'absolute', right: '5%', bottom: 44, color: '#6c5ce7', opacity: 0.10, fontSize: 52 }}
        />

        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <Stack spacing={2} alignItems="center" textAlign="center" mb={{ xs: 5, md: 6 }}>
            <Chip
              icon={<CakeIcon />}
              label="Choose their celebration style"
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
              component="h2"
              sx={{
                maxWidth: 760,
                fontFamily: 'var(--font-fredoka), Fredoka, sans-serif',
                fontWeight: 800,
                fontSize: { xs: '2.25rem', sm: '3rem', md: '3.5rem' },
                lineHeight: 1.05,
                letterSpacing: '-0.04em',
              }}
            >
              Find their perfect
              <Box component="span" sx={{ display: 'block', color: '#ec4899' }}>
                party theme
              </Box>
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 610, lineHeight: 1.75 }}>
              Choose a design, personalize every detail, and share a joyful celebration website with family and friends.
            </Typography>
          </Stack>

          <Grid container spacing={{ xs: 3, md: 4 }} justifyContent="center">
            {themes.map((theme, index) => (
              <Grid key={theme.id} size={{ xs: 12, md: 6 }}>
                <Card
                  sx={{
                    position: 'relative',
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
                      transform: 'translateY(-8px) rotate(-0.25deg)',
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
                      sx={{
                        borderRadius: '20px',
                        objectFit: 'cover',
                        bgcolor: '#fdf2f8',
                        aspectRatio: { xs: '16 / 10', md: '16 / 9' },
                      }}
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
                          boxShadow: '0 8px 18px rgba(236,72,153,.16)',
                        }}
                      />
                    </Stack>
                    <Typography variant="body2" color="text.secondary" mb={2.5} lineHeight={1.75}>
                      {theme.description}
                    </Typography>
                    <Stack spacing={1.1}>
                      {theme.features.slice(0, 4).map((feat) => (
                        <Stack key={feat} direction="row" spacing={1} alignItems="flex-start">
                          <CheckCircleIcon sx={{ color: index === 0 ? '#ec4899' : '#8b5cf6', mt: 0.15 }} fontSize="small" />
                          <Typography variant="body2" lineHeight={1.55}>{feat}</Typography>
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
                      sx={{
                        borderRadius: 99,
                        py: 1.15,
                        borderColor: '#d8b4fe',
                        color: '#7e22ce',
                        '&:hover': { borderColor: '#c084fc', bgcolor: '#faf5ff' },
                      }}
                    >
                      View Demo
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
                        '&:hover': { bgcolor: '#db2777', boxShadow: '0 14px 30px rgba(236,72,153,.28)' },
                      }}
                    >
                      Get Now
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Features & Benefits */}
      <Box
        id="features"
        sx={{
          bgcolor: '#fffaf7',
          py: { xs: 8, md: 10 },
          borderTop: '1px solid rgba(236,72,153,.10)',
          borderBottom: '1px solid rgba(236,72,153,.10)',
        }}
      >
        <Container maxWidth="lg">
          <Stack spacing={1} textAlign="center" mb={6}>
            <Typography
              component="h2"
              sx={{
                fontFamily: 'var(--font-fredoka), Fredoka, sans-serif',
                fontWeight: 800,
                fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' },
                letterSpacing: '-0.03em',
              }}
            >
              Everything for an unforgettable celebration
            </Typography>
            <Typography variant="body1" color="text.secondary">
              One simple place to create, personalize, manage, and share their special day.
            </Typography>
          </Stack>
          <Grid container spacing={3}>
            {[
              {
                icon: <AutoAwesomeIcon sx={{ color: '#ec4899' }} fontSize="large" />,
                title: 'Create in minutes',
                desc: 'Choose a theme, personalize the details, upload photos, and publish—without design or coding experience.',
              },
              {
                icon: <CloudUploadIcon sx={{ color: '#8b5cf6' }} fontSize="large" />,
                title: 'Bring your memories',
                desc: 'Add favorite photos and videos easily and keep every memory together in one beautiful gallery.',
              },
              {
                icon: <MailOutlineIcon sx={{ color: '#f59e0b' }} fontSize="large" />,
                title: 'Invite everyone',
                desc: 'Share the website, collect RSVPs, and keep family and friends updated in a few simple clicks.',
              },
              {
                icon: <PublicIcon sx={{ color: '#38bdf8' }} fontSize="large" />,
                title: 'Share one private link',
                desc: 'Publish a personalized URL that works beautifully on phones, tablets, and desktops.',
              },
            ].map((item) => (
              <Grid key={item.title} size={{ xs: 12, sm: 6, md: 3 }}>
                <Card
                  sx={{
                    height: '100%',
                    p: 2.5,
                    borderRadius: 4,
                    border: '1px solid rgba(236,72,153,.10)',
                    boxShadow: '0 14px 36px rgba(74,35,90,.07)',
                  }}
                >
                  <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
                    <Box
                      sx={{
                        width: 54,
                        height: 54,
                        borderRadius: '50%',
                        display: 'grid',
                        placeItems: 'center',
                        bgcolor: '#fff',
                        border: '1px solid rgba(100,116,139,.10)',
                        mb: 2,
                      }}
                    >
                      {item.icon}
                    </Box>
                    <Typography
                      gutterBottom
                      sx={{ fontFamily: 'var(--font-fredoka), Fredoka, sans-serif', fontWeight: 800, fontSize: '1.15rem' }}
                    >
                      {item.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" lineHeight={1.75}>
                      {item.desc}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* How It Works */}
      <Box
        id="how-it-works"
        sx={{
          position: 'relative',
          overflow: 'hidden',
          bgcolor: '#fffaf7',
          py: { xs: 8, md: 10 },
          borderTop: '1px solid rgba(236,72,153,.10)',
          borderBottom: '1px solid rgba(236,72,153,.10)',
        }}
      >
        <Box
          aria-hidden="true"
          sx={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(circle at 8% 22%, rgba(236,72,153,.09) 0 3px, transparent 4px), radial-gradient(circle at 92% 18%, rgba(108,92,231,.09) 0 4px, transparent 5px), radial-gradient(circle at 84% 86%, rgba(245,158,11,.09) 0 3px, transparent 4px)',
            backgroundSize: '84px 84px, 108px 108px, 72px 72px',
            pointerEvents: 'none',
          }}
        />
        <CelebrationIcon
          aria-hidden="true"
          sx={{ position: 'absolute', top: 42, left: '4%', color: '#ec4899', opacity: 0.10, fontSize: 48, transform: 'rotate(-12deg)' }}
        />
        <AutoAwesomeIcon
          aria-hidden="true"
          sx={{ position: 'absolute', right: '4%', bottom: 38, color: '#6c5ce7', opacity: 0.10, fontSize: 52 }}
        />

        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <Stack spacing={2} alignItems="center" textAlign="center" mb={{ xs: 5, md: 6 }}>
            <Chip
              icon={<CelebrationIcon />}
              label="Simple from start to celebration"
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
              component="h2"
              sx={{
                maxWidth: 820,
                fontFamily: 'var(--font-fredoka), Fredoka, sans-serif',
                fontWeight: 800,
                fontSize: { xs: '2.25rem', sm: '3rem', md: '3.5rem' },
                lineHeight: 1.05,
                letterSpacing: '-0.04em',
              }}
            >
              Your party website in
              <Box component="span" sx={{ display: 'block', color: '#ec4899' }}>
                four easy steps
              </Box>
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 610, lineHeight: 1.75 }}>
              From the first photo to the final RSVP, we make it simple.
            </Typography>
          </Stack>

          <Grid container spacing={{ xs: 3, md: 2.5 }} alignItems="stretch">
            {[
              { step: '01', title: 'Pick a theme', desc: 'Explore the collection and find the look that matches their personality.', color: '#ec4899', tint: '#fff1f7' },
              { step: '02', title: 'Make it yours', desc: 'Add names, dates, photos, party details, and favorite memories.', color: '#6c5ce7', tint: '#f5f3ff' },
              { step: '03', title: 'Invite your guests', desc: 'Connect your inbox and share RSVPs and celebration updates.', color: '#f59e0b', tint: '#fffbeb' },
              { step: '04', title: 'Publish & celebrate', desc: 'Go live with one memorable link and enjoy the special day.', color: '#38bdf8', tint: '#eff6ff' },
            ].map((s, index) => (
              <Grid key={s.step} size={{ xs: 12, sm: 6, md: 3 }}>
                <Card
                  sx={{
                    position: 'relative',
                    height: '100%',
                    p: { xs: 2.5, sm: 3 },
                    borderRadius: '28px',
                    border: '1px solid rgba(236,72,153,.10)',
                    bgcolor: '#fff',
                    boxShadow: '0 18px 45px rgba(74,35,90,.08)',
                    overflow: 'visible',
                    transition: 'transform .25s ease, box-shadow .25s ease',
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: '0 24px 55px rgba(74,35,90,.13)',
                    },
                    '&::after': index < 3 ? {
                      content: '""',
                      position: 'absolute',
                      right: { md: '-18px', xs: 'auto' },
                      bottom: { md: '50%', xs: '-18px' },
                      left: { md: 'auto', xs: '50%' },
                      width: 36,
                      height: 36,
                      borderRadius: '50%',
                      bgcolor: '#fffaf7',
                      border: '1px solid rgba(236,72,153,.12)',
                      zIndex: 2,
                      transform: { md: 'translateY(50%)', xs: 'translateX(-50%)' },
                      display: { xs: 'none', sm: 'none', md: 'block' },
                    } : {},
                  }}
                >
                  <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
                    <Box
                      sx={{
                        width: 68,
                        height: 68,
                        borderRadius: '50% 50% 46% 46%',
                        display: 'grid',
                        placeItems: 'center',
                        bgcolor: s.tint,
                        color: s.color,
                        mb: 2.5,
                        border: `1px solid ${s.color}20`,
                        boxShadow: `0 12px 28px ${s.color}18`,
                        fontFamily: 'var(--font-fredoka), Fredoka, sans-serif',
                        fontWeight: 800,
                        fontSize: '1.25rem',
                        transform: index % 2 === 0 ? 'rotate(-4deg)' : 'rotate(4deg)',
                      }}
                    >
                      {s.step}
                    </Box>
                    <Typography
                      gutterBottom
                      sx={{
                        fontFamily: 'var(--font-fredoka), Fredoka, sans-serif',
                        fontWeight: 800,
                        fontSize: '1.25rem',
                        lineHeight: 1.2,
                      }}
                    >
                      {s.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" lineHeight={1.75}>
                      {s.desc}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Testimonials */}
      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          bgcolor: '#fffaf7',
          py: { xs: 8, md: 10 },
          borderTop: '1px solid rgba(236,72,153,.10)',
          borderBottom: '1px solid rgba(236,72,153,.10)',
        }}
      >
        <Box
          aria-hidden="true"
          sx={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(circle at 7% 20%, rgba(236,72,153,.09) 0 3px, transparent 4px), radial-gradient(circle at 92% 28%, rgba(108,92,231,.09) 0 4px, transparent 5px), radial-gradient(circle at 84% 82%, rgba(245,158,11,.09) 0 3px, transparent 4px)',
            backgroundSize: '84px 84px, 108px 108px, 72px 72px',
            pointerEvents: 'none',
          }}
        />
        <CelebrationIcon
          aria-hidden="true"
          sx={{ position: 'absolute', top: 46, left: '4%', color: '#ec4899', opacity: 0.10, fontSize: 48, transform: 'rotate(-12deg)' }}
        />
        <AutoAwesomeIcon
          aria-hidden="true"
          sx={{ position: 'absolute', right: '4%', bottom: 38, color: '#6c5ce7', opacity: 0.10, fontSize: 52 }}
        />

        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <Stack spacing={2} alignItems="center" textAlign="center" mb={{ xs: 5, md: 6 }}>
            <Chip
              icon={<CakeIcon />}
              label="Real family celebrations"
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
              component="h2"
              sx={{
                maxWidth: 760,
                fontFamily: 'var(--font-fredoka), Fredoka, sans-serif',
                fontWeight: 800,
                fontSize: { xs: '2.25rem', sm: '3rem', md: '3.5rem' },
                lineHeight: 1.05,
                letterSpacing: '-0.04em',
              }}
            >
              Loved by families,
              <Box component="span" sx={{ display: 'block', color: '#ec4899' }}>
                remembered forever
              </Box>
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 610, lineHeight: 1.75 }}>
              Parents use BirthdayShowcase to turn special moments into celebrations everyone can share.
            </Typography>
          </Stack>

          <Grid container spacing={3}>
            {[
              {
                name: 'Emily Rodriguez',
                role: 'Panda theme customer',
                quote: 'The interactive games kept the kids entertained, and sharing the website with family was effortless.',
                color: '#ec4899',
                tint: '#fff1f7',
              },
              {
                name: 'Sarah Mitchell',
                role: 'Princess theme customer',
                quote: 'The magical entrance made my daughter feel like the star of the party. It was beautiful and so easy to personalize.',
                color: '#6c5ce7',
                tint: '#f5f3ff',
              },
              {
                name: 'James Wilson',
                role: 'Parent & event planner',
                quote: 'We organized photos, RSVPs, and every party detail in one place. It made planning feel effortless.',
                color: '#38bdf8',
                tint: '#eff6ff',
              },
            ].map((item) => (
              <Grid key={item.name} size={{ xs: 12, md: 4 }}>
                <Card
                  sx={{
                    position: 'relative',
                    height: '100%',
                    p: { xs: 2.5, sm: 3 },
                    borderRadius: '28px',
                    border: '1px solid rgba(236,72,153,.10)',
                    bgcolor: '#fff',
                    boxShadow: '0 18px 45px rgba(74,35,90,.08)',
                    transition: 'transform .25s ease, box-shadow .25s ease',
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: '0 24px 55px rgba(74,35,90,.13)',
                    },
                  }}
                >
                  <CardContent sx={{ p: 0, height: '100%', display: 'flex', flexDirection: 'column', '&:last-child': { pb: 0 } }}>
                    <Box
                      sx={{
                        width: 48,
                        height: 48,
                        borderRadius: '50%',
                        display: 'grid',
                        placeItems: 'center',
                        mb: 2.5,
                        bgcolor: item.tint,
                        color: item.color,
                        border: `2px solid #fff`,
                        boxShadow: `0 8px 20px ${item.color}20`,
                        fontFamily: 'var(--font-fredoka), Fredoka, sans-serif',
                        fontWeight: 800,
                      }}
                    >
                      {item.name[0]}
                    </Box>
                    <Typography
                      gutterBottom
                      sx={{
                        fontFamily: 'var(--font-fredoka), Fredoka, sans-serif',
                        fontWeight: 800,
                        fontSize: '1.25rem',
                        lineHeight: 1.2,
                      }}
                    >
                      {item.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" lineHeight={1.75} sx={{ flexGrow: 1 }}>
                      {item.quote}
                    </Typography>
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <Avatar
                        sx={{
                          width: 48,
                          height: 48,
                          bgcolor: item.tint,
                          color: item.color,
                          border: `2px solid #fff`,
                          boxShadow: `0 8px 20px ${item.color}20`,
                          fontFamily: 'var(--font-fredoka), Fredoka, sans-serif',
                          fontWeight: 800,
                        }}
                      >
                        {item.name[0]}
                      </Avatar>
                      <Box>
                        <Typography sx={{ fontFamily: 'var(--font-fredoka), Fredoka, sans-serif', fontWeight: 800 }}>
                          {item.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {item.role}
                        </Typography>
                      </Box>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* FAQ */}
      <Box
        id="faq"
        sx={{
          position: 'relative',
          overflow: 'hidden',
          bgcolor: '#fffaf7',
          py: { xs: 8, md: 10 },
          borderTop: '1px solid rgba(236,72,153,.10)',
        }}
      >
        <Box
          aria-hidden="true"
          sx={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(circle at 8% 20%, rgba(236,72,153,.09) 0 3px, transparent 4px), radial-gradient(circle at 92% 24%, rgba(108,92,231,.09) 0 4px, transparent 5px), radial-gradient(circle at 82% 84%, rgba(245,158,11,.09) 0 3px, transparent 4px)',
            backgroundSize: '84px 84px, 108px 108px, 72px 72px',
            pointerEvents: 'none',
          }}
        />
        <CelebrationIcon
          aria-hidden="true"
          sx={{ position: 'absolute', top: 42, left: '4%', color: '#ec4899', opacity: 0.10, fontSize: 48, transform: 'rotate(-12deg)' }}
        />
        <AutoAwesomeIcon
          aria-hidden="true"
          sx={{ position: 'absolute', right: '4%', bottom: 38, color: '#6c5ce7', opacity: 0.10, fontSize: 52 }}
        />

        <Container maxWidth="md" sx={{ position: 'relative', zIndex: 1 }}>
          <Stack spacing={2} alignItems="center" textAlign="center" mb={{ xs: 4, md: 5 }}>
            <Chip
              icon={<CelebrationIcon />}
              label="Helpful answers"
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
              component="h2"
              sx={{
                maxWidth: 760,
                fontFamily: 'var(--font-fredoka), Fredoka, sans-serif',
                fontWeight: 800,
                fontSize: { xs: '2.25rem', sm: '3rem', md: '3.5rem' },
                lineHeight: 1.05,
                letterSpacing: '-0.04em',
              }}
            >
              Questions about your
              <Box component="span" sx={{ display: 'block', color: '#ec4899' }}>
                celebration website?
              </Box>
            </Typography>
          </Stack>

          <Stack spacing={1.5}>
            {[
              {
                q: 'Can I preview a theme before purchasing?',
                a: 'Yes! Preview either theme to explore the full experience, animations, and interactive features before choosing one.',
              },
              {
                q: 'Can I buy multiple themes under one account?',
                a: 'Yes. Purchases made with the same email can be managed together from one simple account dashboard.',
              },
              {
                q: 'Do draft edits affect my live published website?',
                a: 'No. You can personalize and save drafts safely. Your public celebration link updates only when you publish.',
              },
              {
                q: 'What payment methods are supported?',
                a: 'Secure checkout is available through Stripe for international credit and debit cards, with additional regional payment options where supported.',
              },
            ].map((faq, index) => (
              <Accordion
                key={faq.q}
                elevation={0}
                disableGutters
                sx={{
                  border: '1px solid rgba(236,72,153,.12)',
                  borderRadius: '20px',
                  bgcolor: '#fff',
                  boxShadow: '0 12px 32px rgba(74,35,90,.06)',
                  overflow: 'hidden',
                  '&:before': { display: 'none' },
                  '&.Mui-expanded': {
                    mb: 1.5,
                    boxShadow: '0 18px 38px rgba(74,35,90,.10)',
                  },
                }}
              >
                <AccordionSummary
                  expandIcon={
                    <Box
                      sx={{
                        width: 34,
                        height: 34,
                        borderRadius: '50%',
                        display: 'grid',
                        placeItems: 'center',
                        bgcolor: index % 2 === 0 ? '#fff1f7' : '#f5f3ff',
                        color: index % 2 === 0 ? '#db2777' : '#7c3aed',
                      }}
                    >
                      <ExpandMoreIcon />
                    </Box>
                  }
                  sx={{
                    px: { xs: 2.25, sm: 3 },
                    py: 1.25,
                    minHeight: 72,
                    '& .MuiAccordionSummary-content': { my: 1.5 },
                  }}
                >
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <Box
                      sx={{
                        width: 38,
                        height: 38,
                        borderRadius: '50%',
                        display: { xs: 'none', sm: 'grid' },
                        placeItems: 'center',
                        flexShrink: 0,
                        bgcolor: index % 2 === 0 ? '#fff1f7' : '#f5f3ff',
                        color: index % 2 === 0 ? '#db2777' : '#7c3aed',
                        fontFamily: 'var(--font-fredoka), Fredoka, sans-serif',
                        fontWeight: 800,
                      }}
                    >
                      {index + 1}
                    </Box>
                    <Typography
                      sx={{
                        fontFamily: 'var(--font-fredoka), Fredoka, sans-serif',
                        fontWeight: 800,
                        fontSize: { xs: '1rem', sm: '1.05rem' },
                        textAlign: 'left',
                      }}
                    >
                      {faq.q}
                    </Typography>
                  </Stack>
                </AccordionSummary>
                <AccordionDetails
                  sx={{
                    px: { xs: 2.25, sm: 3 },
                    pb: 3,
                    pt: 0,
                    borderTop: '1px solid rgba(100,116,139,.08)',
                  }}
                >
                  <Typography variant="body2" color="text.secondary" sx={{ pt: 2.25, lineHeight: 1.75 }}>
                    {faq.a}
                  </Typography>
                </AccordionDetails>
              </Accordion>
            ))}
          </Stack>
        </Container>
      </Box>

      {/* Blog */}
      <Box
        id="blog"
        sx={{
          position: 'relative',
          overflow: 'hidden',
          bgcolor: '#fff',
          py: { xs: 8, md: 10 },
          borderTop: '1px solid rgba(236,72,153,.10)',
          borderBottom: '1px solid rgba(236,72,153,.10)',
        }}
      >
        <Box
          aria-hidden="true"
          sx={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(circle at 8% 20%, rgba(236,72,153,.08) 0 3px, transparent 4px), radial-gradient(circle at 92% 24%, rgba(108,92,231,.08) 0 4px, transparent 5px), radial-gradient(circle at 82% 84%, rgba(245,158,11,.08) 0 3px, transparent 4px)',
            backgroundSize: '84px 84px, 108px 108px, 72px 72px',
            pointerEvents: 'none',
          }}
        />

        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', md: 'flex-end' }}
            spacing={3}
            mb={{ xs: 4, md: 5 }}
          >
            <Box>
              <Chip
                icon={<AutoAwesomeIcon />}
                label="Ideas for a memorable celebration"
                sx={{
                  bgcolor: '#fff1f7',
                  color: '#c026d3',
                  border: '1px solid rgba(192,38,211,.18)',
                  height: 38,
                  px: 0.8,
                  mb: 2,
                  fontWeight: 800,
                }}
              />
              <Typography
                component="h2"
                sx={{
                  maxWidth: 700,
                  fontFamily: 'var(--font-fredoka), Fredoka, sans-serif',
                  fontWeight: 800,
                  fontSize: { xs: '2.25rem', sm: '3rem', md: '3.5rem' },
                  lineHeight: 1.05,
                  letterSpacing: '-0.04em',
                }}
              >
                Party planning from
                <Box component="span" sx={{ display: 'block', color: '#ec4899' }}>
                  our celebration blog
                </Box>
              </Typography>
            </Box>
            <Button
              component={Link}
              href="/blog"
              variant="outlined"
              size="large"
              sx={{
                borderRadius: 99,
                px: 3,
                borderColor: '#d8b4fe',
                color: '#7e22ce',
                flexShrink: 0,
                '&:hover': { borderColor: '#c084fc', bgcolor: '#faf5ff' },
              }}
            >
              View all articles
            </Button>
          </Stack>

          <Grid container spacing={3}>
            {[
              {
                title: '10 Adorable Panda Birthday Party Ideas for Kids',
                excerpt: 'Bamboo-inspired decor, interactive games, and thoughtful touches for a joyful panda celebration.',
                tag: 'Panda Theme',
                date: 'Nov 28, 2026',
                image: '/themes/panda/images/card-bg-panda.png',
                color: '#2e7d32',
              },
              {
                title: 'How to Host a Magical Royal Princess Birthday',
                excerpt: 'Create a fairytale entrance, royal e-cards, and enchanting details every guest will remember.',
                tag: 'Princess Theme',
                date: 'Nov 25, 2026',
                image: '/themes/barbie/princess-cake.jpg',
                color: '#d81b60',
              },
              {
                title: 'Why Digital Invitations & Live Photo Walls Save Hours',
                excerpt: 'Collect RSVPs, share updates, and gather guest photos without the planning-day stress.',
                tag: 'Planning Tips',
                date: 'Nov 20, 2026',
                image: '/fairy-castle.jpg',
                color: '#4f46e5',
              },
            ].map((post) => (
              <Grid key={post.title} size={{ xs: 12, md: 4 }}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                    borderRadius: '24px',
                    border: '1px solid rgba(236,72,153,.10)',
                    boxShadow: '0 16px 42px rgba(74,35,90,.08)',
                    transition: 'transform .25s ease, box-shadow .25s ease',
                    '&:hover': {
                      transform: 'translateY(-7px)',
                      boxShadow: '0 24px 52px rgba(74,35,90,.13)',
                    },
                  }}
                >
                  <CardMedia
                    component="img"
                    height="220"
                    image={post.image}
                    alt=""
                    sx={{ objectFit: 'cover', bgcolor: '#fdf2f8' }}
                  />
                  <CardContent sx={{ flexGrow: 1, p: { xs: 2.5, sm: 3 } }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1} mb={1.5}>
                      <Chip
                        size="small"
                        label={post.tag}
                        sx={{ bgcolor: `${post.color}12`, color: post.color, fontWeight: 800 }}
                      />
                      <Typography variant="caption" color="text.secondary" noWrap>
                        {post.date}
                      </Typography>
                    </Stack>
                    <Typography
                      gutterBottom
                      sx={{
                        fontFamily: 'var(--font-fredoka), Fredoka, sans-serif',
                        fontWeight: 800,
                        fontSize: '1.25rem',
                        lineHeight: 1.25,
                      }}
                    >
                      {post.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" lineHeight={1.75}>
                      {post.excerpt}
                    </Typography>
                  </CardContent>
                  <CardActions sx={{ px: { xs: 2.5, sm: 3 }, pb: 2.5 }}>
                    <Button
                      component={Link}
                      href="/blog"
                      endIcon={<ExpandMoreIcon sx={{ transform: 'rotate(-90deg)' }} />}
                      sx={{ px: 0, color: post.color, fontWeight: 800 }}
                    >
                      Read article
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      <ContactEnquirySection />
      {/* Footer */}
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
        <CakeIcon
          aria-hidden="true"
          sx={{ position: 'absolute', right: '5%', top: 38, color: '#c4b5fd', opacity: 0.14, fontSize: 52, transform: 'rotate(8deg)' }}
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
                Create a beautiful birthday website with treasured photos, heartfelt wishes, RSVP updates, a gift wish list, countdown, music, and interactive moments—all personalized for the person you love.
              </Typography>

              <Button
                component={Link}
                href="/#themes"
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
              <Typography
                sx={{
                  fontFamily: 'var(--font-fredoka), Fredoka, sans-serif',
                  fontWeight: 800,
                  mb: 0.5,
                }}
              >
                Explore
              </Typography>
              {[
                ['Themes', '/#themes'],
                ['Features', '/#features'],
                ['How it works', '/#how-it-works'],
              ].map(([label, href]) => (
                <Link
                  key={href}
                  href={href}
                  style={{ color: 'rgba(255,255,255,.68)', fontSize: '0.9rem', fontWeight: 600 }}
                >
                  {label}
                </Link>
              ))}
            </Stack>

            <Stack spacing={1.5}>
              <Typography
                sx={{
                  fontFamily: 'var(--font-fredoka), Fredoka, sans-serif',
                  fontWeight: 800,
                  mb: 0.5,
                }}
              >
                Support
              </Typography>
              {[
                ['FAQ', '/#faq'],
                ['Live demo', '/preview/panda-theme'],
                ['Admin login', '/admin/login'],
              ].map(([label, href]) => (
                <Link
                  key={href}
                  href={href}
                  style={{ color: 'rgba(255,255,255,.68)', fontSize: '0.9rem', fontWeight: 600 }}
                >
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
              Made for families, birthdays & unforgettable moments •{' '}
              <a href="/blog" style={{ color: '#c7d2fe', textDecoration: 'underline' }}>
                Read our Blog
              </a>
            </Typography>
          </Stack>
        </Container>
      </Box>
      <MarketingFloatingWidgets />
    </Box>
  );
}
