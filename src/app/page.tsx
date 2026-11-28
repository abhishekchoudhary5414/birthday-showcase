import React from 'react';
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

      {/* Hero Section (100vh, White Background with Birthday Elements) */}
      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          bgcolor: 'background.paper',
          color: 'text.primary',
          minHeight: { xs: 'calc(100vh - 68px)', sm: 'calc(100vh - 96px)' },
          display: 'flex',
          alignItems: 'center',
          py: { xs: 6, md: 4 },
          borderBottom: '1px solid var(--border)',
        }}
      >
        {/* Subtle Birthday Decorative Background Elements */}
        <Box
          aria-hidden="true"
          sx={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background:
              'radial-gradient(circle at 12% 20%, rgba(236, 72, 153, 0.08) 0%, transparent 35%), radial-gradient(circle at 88% 75%, rgba(108, 92, 231, 0.08) 0%, transparent 40%)',
          }}
        />
        <CelebrationIcon
          aria-hidden="true"
          color="primary"
          sx={{ position: 'absolute', top: '12%', left: '6%', fontSize: 44, opacity: 0.14, pointerEvents: 'none' }}
        />
        <CakeIcon
          aria-hidden="true"
          color="secondary"
          sx={{ position: 'absolute', bottom: '14%', left: '44%', fontSize: 48, opacity: 0.14, pointerEvents: 'none' }}
        />
        <AutoAwesomeIcon
          aria-hidden="true"
          color="primary"
          sx={{ position: 'absolute', top: '16%', right: '8%', fontSize: 40, opacity: 0.14, pointerEvents: 'none' }}
        />
        <CardGiftcardIcon
          aria-hidden="true"
          color="secondary"
          sx={{ position: 'absolute', bottom: '10%', right: '10%', fontSize: 44, opacity: 0.14, pointerEvents: 'none' }}
        />

        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <Grid container spacing={{ xs: 4, md: 6 }} alignItems="center">
            <Grid size={{ xs: 12, md: 6 }}>
              <Stack spacing={3} alignItems={{ xs: 'center', md: 'flex-start' }} textAlign={{ xs: 'center', md: 'left' }}>
                <Chip
                  icon={<AutoAwesomeIcon />}
                  label="Custom Interactive Birthday Websites"
                  color="secondary"
                  sx={{ fontWeight: 700, px: 0.5 }}
                />
                <Typography
                  variant="h2"
                  component="h1"
                  sx={{ fontSize: { xs: '2.1rem', sm: '2.8rem', md: '3.4rem' }, lineHeight: 1.12 }}
                >
                  Launch a Magical Birthday Website in Minutes
                </Typography>
                <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 400, fontSize: { xs: '1rem', md: '1.15rem' } }}>
                  Pick a handcrafted Panda or Royal Princess theme, customize photos &amp; RSVP in one
                  dashboard, connect Google Drive &amp; Gmail, and share your unique URL.
                </Typography>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} pt={1} width={{ xs: '100%', sm: 'auto' }}>
                  <Button
                    component={Link}
                    href="#themes"
                    variant="contained"
                    color="primary"
                    size="large"
                    sx={{ borderRadius: 99, px: 3.5 }}
                  >
                    Explore Themes (₹1)
                  </Button>
                  <Button
                    component={Link}
                    href="/preview/panda-theme"
                    variant="outlined"
                    color="secondary"
                    size="large"
                    sx={{ borderRadius: 99, px: 3.5 }}
                  >
                    Live Demo
                  </Button>
                </Stack>
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <Grid container spacing={2}>
                <Grid size={{ xs: 6 }}>
                  <Card sx={{ overflow: 'hidden', borderRadius: 3 }}>
                    <Box
                      component="img"
                      src="/themes/panda/images/card-bg-panda.png"
                      alt="Panda Birthday Theme"
                      sx={{ width: '100%', height: { xs: 150, sm: 210 }, objectFit: 'cover', display: 'block' }}
                    />
                  </Card>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Card sx={{ overflow: 'hidden', borderRadius: 3, mt: { xs: 0, sm: 3 } }}>
                    <Box
                      component="img"
                      src="/themes/barbie/princess-aurelia.jpg"
                      alt="Princess Birthday Theme"
                      sx={{ width: '100%', height: { xs: 150, sm: 210 }, objectFit: 'cover', display: 'block' }}
                    />
                  </Card>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Card sx={{ overflow: 'hidden', borderRadius: 3 }}>
                    <Box
                      component="img"
                      src="/princess-cake.jpg"
                      alt="Royal Birthday Cake"
                      sx={{ width: '100%', height: { xs: 130, sm: 170 }, objectFit: 'cover', display: 'block' }}
                    />
                  </Card>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Card sx={{ overflow: 'hidden', borderRadius: 3, mt: { xs: 0, sm: 2 } }}>
                    <Box
                      component="img"
                      src="/fairy-castle.jpg"
                      alt="Fairy Castle Celebration"
                      sx={{ width: '100%', height: { xs: 130, sm: 170 }, objectFit: 'cover', display: 'block' }}
                    />
                  </Card>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Featured Themes */}
      <Container id="themes" maxWidth="lg" sx={{ py: 10 }}>
        <Stack spacing={1} textAlign="center" mb={6}>
          <Typography variant="h3">Featured Birthday Themes</Typography>
          <Typography variant="body1" color="text.secondary">
            Each theme preserves its original animations, games, and interactive experiences.
          </Typography>
        </Stack>

        <Grid container spacing={4}>
          {themes.map((theme) => (
            <Grid key={theme.id} size={{ xs: 12, md: 6 }}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardMedia
                  component="img"
                  height="260"
                  image={theme.previewImage}
                  alt={theme.name}
                  sx={{ objectFit: 'cover' }}
                />
                <CardContent sx={{ flexGrow: 1 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                    <Typography variant="h5" fontWeight={700}>
                      {theme.name}
                    </Typography>
                    <Chip
                      label={`₹${theme.priceInr} / $${theme.priceUsd}`}
                      color="primary"
                      variant="outlined"
                    />
                  </Stack>
                  <Typography variant="body2" color="text.secondary" mb={2}>
                    {theme.description}
                  </Typography>
                  <Stack spacing={1}>
                    {theme.features.slice(0, 4).map((feat) => (
                      <Stack key={feat} direction="row" spacing={1} alignItems="center">
                        <CheckCircleIcon color="success" fontSize="small" />
                        <Typography variant="body2">{feat}</Typography>
                      </Stack>
                    ))}
                  </Stack>
                </CardContent>
                <CardActions sx={{ p: 2, pt: 0, gap: 1 }}>
                  <Button
                    component={Link}
                    href={`/preview/${theme.slug}`}
                    variant="outlined"
                    startIcon={<VisibilityIcon />}
                    fullWidth
                  >
                    Live Preview
                  </Button>
                  <Button
                    component={Link}
                    href={`/themes/${theme.slug}`}
                    variant="contained"
                    startIcon={<ShoppingBagIcon />}
                    fullWidth
                  >
                    View &amp; Buy
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Features & Benefits */}
      <Box id="features" sx={{ bgcolor: 'background.paper', py: 10, borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <Container maxWidth="lg">
          <Stack spacing={1} textAlign="center" mb={6}>
            <Typography variant="h3">Everything You Need in One Platform</Typography>
            <Typography variant="body1" color="text.secondary">
              Built for parents, event planners, and families who want a stress-free celebration.
            </Typography>
          </Stack>
          <Grid container spacing={3}>
            {[
              {
                icon: <AutoAwesomeIcon color="primary" fontSize="large" />,
                title: 'Centralized Admin Dashboard',
                desc: 'Manage all your purchased themes, draft previews, and published sites from one place.',
              },
              {
                icon: <CloudUploadIcon color="primary" fontSize="large" />,
                title: 'Google Drive & Instagram Sync',
                desc: 'Import photos and videos directly from your own Google Drive or Instagram account.',
              },
              {
                icon: <MailOutlineIcon color="primary" fontSize="large" />,
                title: 'Gmail Guest Invitations',
                desc: 'Send personalized birthday invitations and RSVP reminders via your connected Gmail.',
              },
              {
                icon: <PublicIcon color="primary" fontSize="large" />,
                title: 'Unique Public URLs',
                desc: 'Publish to a clean, shareable URL like domain.com/riya/panda-theme/01.',
              },
            ].map((item) => (
              <Grid key={item.title} size={{ xs: 12, sm: 6, md: 3 }}>
                <Card sx={{ height: '100%', p: 2 }}>
                  <CardContent>
                    <Box mb={2}>{item.icon}</Box>
                    <Typography variant="h6" gutterBottom>
                      {item.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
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
      <Container id="how-it-works" maxWidth="lg" sx={{ py: 10 }}>
        <Stack spacing={1} textAlign="center" mb={6}>
          <Typography variant="h3">How It Works</Typography>
          <Typography variant="body1" color="text.secondary">
            From theme selection to live celebration in 4 simple steps.
          </Typography>
        </Stack>
        <Grid container spacing={3}>
          {[
            { step: '01', title: 'Pick a Theme', desc: 'Preview Panda or Barbie live and purchase with Razorpay or Stripe.' },
            { step: '02', title: 'Activate Account', desc: 'Receive an instant welcome email with a secure activation link.' },
            { step: '03', title: 'Customize & Connect', desc: 'Edit details, upload media, and connect Drive, Gmail, or Instagram.' },
            { step: '04', title: 'Publish & Share', desc: 'Publish your site to get your unique URL and invite guests.' },
          ].map((s) => (
            <Grid key={s.step} size={{ xs: 12, sm: 6, md: 3 }}>
              <Card sx={{ height: '100%', p: 2 }}>
                <CardContent>
                  <Typography variant="h4" color="primary" fontWeight={800} gutterBottom>
                    {s.step}
                  </Typography>
                  <Typography variant="h6" gutterBottom>
                    {s.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {s.desc}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Pricing */}
      <Box id="pricing" sx={{ bgcolor: 'background.paper', py: 10, borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <Container maxWidth="md">
          <Stack spacing={1} textAlign="center" mb={6}>
            <Typography variant="h3">Simple One-Time Pricing</Typography>
            <Typography variant="body1" color="text.secondary">
              Pay once per theme. No recurring subscriptions.
            </Typography>
          </Stack>
          <Grid container spacing={4}>
            {themes.map((t) => (
              <Grid key={t.id} size={{ xs: 12, md: 6 }}>
                <Card sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Typography variant="h5" fontWeight={700} gutterBottom>
                      {t.name}
                    </Typography>
                    <Typography variant="h3" color="primary" fontWeight={800} my={2}>
                      ₹{t.priceInr}{' '}
                      <Typography component="span" variant="body1" color="text.secondary">
                        / ${t.priceUsd} USD
                      </Typography>
                    </Typography>
                    <Stack spacing={1} mt={2}>
                      {t.features.map((f) => (
                        <Stack key={f} direction="row" spacing={1} alignItems="center">
                          <CheckCircleIcon color="success" fontSize="small" />
                          <Typography variant="body2">{f}</Typography>
                        </Stack>
                      ))}
                    </Stack>
                  </CardContent>
                  <CardActions sx={{ pt: 2 }}>
                    <Button
                      component={Link}
                      href={`/themes/${t.slug}`}
                      variant="contained"
                      fullWidth
                      size="large"
                    >
                      Get {t.name}
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Testimonials */}
      <Container maxWidth="lg" sx={{ py: 10 }}>
        <Stack spacing={1} textAlign="center" mb={6}>
          <Typography variant="h3">Loved by Parents</Typography>
        </Stack>
        <Grid container spacing={3}>
          {[
            {
              name: 'Riya Sharma',
              role: 'Purchased Panda Theme',
              quote: 'Our guests loved the interactive panda games and fortune jar! Publishing took less than 10 minutes.',
            },
            {
              name: 'Ananya Patel',
              role: 'Purchased Barbie Theme',
              quote: 'The royal entrance animation made my daughter feel like a real princess. Worth every rupee!',
            },
            {
              name: 'Rahul Verma',
              role: 'Purchased Both Themes',
              quote: 'Managing both kids’ birthday sites from one dashboard with Google Drive photos is super convenient.',
            },
          ].map((item) => (
            <Grid key={item.name} size={{ xs: 12, md: 4 }}>
              <Card sx={{ height: '100%', p: 2 }}>
                <CardContent>
                  <Typography variant="body1" mb={3}>
                    &ldquo;{item.quote}&rdquo;
                  </Typography>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Avatar>{item.name[0]}</Avatar>
                    <Box>
                      <Typography variant="subtitle2" fontWeight={700}>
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

      {/* FAQ */}
      <Box id="faq" sx={{ bgcolor: 'background.paper', py: 10, borderTop: '1px solid var(--border)' }}>
        <Container maxWidth="md">
          <Typography variant="h3" textAlign="center" mb={4}>
            Frequently Asked Questions
          </Typography>
          {[
            {
              q: 'Can I preview a theme before purchasing?',
              a: 'Yes! Click Live Preview on any theme to experience the full interactive website before buying.',
            },
            {
              q: 'Can I buy multiple themes under one account?',
              a: 'Yes. If you purchase both Panda and Barbie using the same email, both themes appear in your single admin dashboard.',
            },
            {
              q: 'Do draft edits affect my live published website?',
              a: 'No. All edits are saved as a draft first. Your public URL only updates when you click Publish.',
            },
            {
              q: 'What payment methods are supported?',
              a: 'We support Razorpay (UPI, Cards, Netbanking in INR) and Stripe (International Cards in USD).',
            },
          ].map((faq) => (
            <Accordion key={faq.q} elevation={0} sx={{ border: '1px solid var(--border)', mb: 1.5 }}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography fontWeight={600}>{faq.q}</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Typography variant="body2" color="text.secondary">
                  {faq.a}
                </Typography>
              </AccordionDetails>
            </Accordion>
          ))}
        </Container>
      </Box>

      {/* Footer */}
      <Box component="footer" sx={{ py: 4, borderTop: '1px solid var(--border)', textAlign: 'center' }}>
        <Container maxWidth="lg">
          <Typography variant="body2" color="text.secondary">
            © {new Date().getFullYear()} BirthdayShowcase SaaS. All rights reserved.
          </Typography>
        </Container>
      </Box>
    </Box>
  );
}
