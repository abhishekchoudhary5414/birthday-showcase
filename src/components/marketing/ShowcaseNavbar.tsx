'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Container,
  Stack,
  IconButton,
  Drawer,
  List,
  ListItemButton,
  ListItemText,
  Divider,
  Chip,
} from '@mui/material';
import CakeIcon from '@mui/icons-material/Cake';
import LoginIcon from '@mui/icons-material/Login';
import VisibilityIcon from '@mui/icons-material/Visibility';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Themes', href: '/theme' },
  { label: 'Features', href: '/#features' },
  { label: 'How It Works', href: '/#how-it-works' },
  { label: 'FAQ', href: '/#faq' },
  { label: 'Blog', href: '/blog' },
];

export function ShowcaseNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <AppBar
        position="fixed"
        color="inherit"
        elevation={0}
        sx={{
          borderBottom: '1px solid var(--border)',
          bgcolor: 'rgba(255, 255, 255, 0.94)',
          backdropFilter: 'blur(14px)',
          zIndex: 1200,
        }}
      >
        {/* Festive Storefront Promo Strip */}
        <Box
          className="saas-gradient-hero"
          sx={{
            py: 0.6,
            px: 2,
            textAlign: 'center',
            display: { xs: 'none', sm: 'block' },
          }}
        >
          <Typography variant="caption" fontWeight={700} sx={{ letterSpacing: '0.02em' }}>
            Celebrate every milestone — custom interactive birthday websites.{' '}
            <Link href="/theme" style={{ textDecoration: 'underline', marginLeft: 6 }}>
              Browse Themes →
            </Link>
          </Typography>
        </Box>

        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ justifyContent: 'space-between', py: 0.75 }}>
            <Link href="/">
              <Stack direction="row" spacing={1.25} alignItems="center">
                <Box
                  className="saas-gradient-hero"
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: 2.5,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <CakeIcon fontSize="small" />
                </Box>
                <Box>
                  <Stack direction="row" spacing={0.75} alignItems="center">
                    <Typography variant="h6" fontWeight={800} color="text.primary" lineHeight={1.1}>
                      BirthdayShowcase
                    </Typography>
                    <Chip
                      label="PRO"
                      size="small"
                      color="secondary"
                      sx={{ height: 18, fontSize: '0.65rem', fontWeight: 800 }}
                    />
                  </Stack>
                  <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' } }}>
                    Custom Birthday Websites &amp; Invites
                  </Typography>
                </Box>
              </Stack>
            </Link>

            <Stack
              direction="row"
              spacing={0.5}
              sx={{ display: { xs: 'none', md: 'flex' } }}
              alignItems="center"
            >
              {NAV_LINKS.map((item) => (
                <Button
                  key={item.href}
                  component={Link}
                  href={item.href}
                  color="inherit"
                  sx={{
                    color: 'text.secondary',
                    fontWeight: 600,
                    px: 1.5,
                    borderRadius: 99,
                    '&:hover': { color: 'primary.main', bgcolor: 'var(--muted)' },
                  }}
                >
                  {item.label}
                </Button>
              ))}
            </Stack>

            <Stack direction="row" spacing={1.25} alignItems="center">
              <Button
                component={Link}
                href="/preview/panda-theme"
                variant="outlined"
                color="primary"
                size="small"
                startIcon={<VisibilityIcon />}
                sx={{ display: { xs: 'none', lg: 'inline-flex' }, borderRadius: 99, px: 2 }}
              >
                Live Demo
              </Button>
              <Button
                component={Link}
                href="/admin/login"
                variant="contained"
                color="secondary"
                size="small"
                startIcon={<LoginIcon />}
                sx={{ display: { xs: 'none', sm: 'inline-flex' }, borderRadius: 99, px: 2.25 }}
              >
                Admin Login
              </Button>
              <IconButton
                color="inherit"
                onClick={() => setMobileOpen(true)}
                sx={{ display: { xs: 'inline-flex', md: 'none' } }}
                aria-label="Open menu"
              >
                <MenuIcon />
              </IconButton>
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Spacer for fixed AppBar + promo strip */}
      <Box sx={{ height: { xs: 68, sm: 96 } }} />

      {/* Mobile Drawer */}
      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        sx={{ display: { xs: 'block', md: 'none' } }}
        PaperProps={{ sx: { width: 280, p: 2 } }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
          <Stack direction="row" spacing={1} alignItems="center">
            <CakeIcon color="secondary" />
            <Typography variant="subtitle1" fontWeight={800}>
              BirthdayShowcase
            </Typography>
          </Stack>
          <IconButton onClick={() => setMobileOpen(false)} aria-label="Close menu">
            <CloseIcon />
          </IconButton>
        </Stack>
        <Divider sx={{ mb: 1 }} />
        <List>
          {NAV_LINKS.map((item) => (
            <ListItemButton
              key={item.href}
              component={Link}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              sx={{ borderRadius: 2 }}
            >
              <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: 600 }} />
            </ListItemButton>
          ))}
        </List>
        <Stack spacing={1.5} mt={2}>
          <Button
            component={Link}
            href="/preview/panda-theme"
            variant="outlined"
            color="primary"
            startIcon={<VisibilityIcon />}
            fullWidth
            onClick={() => setMobileOpen(false)}
          >
            Live Demo
          </Button>
          <Button
            component={Link}
            href="/admin/login"
            variant="contained"
            color="secondary"
            startIcon={<LoginIcon />}
            fullWidth
            onClick={() => setMobileOpen(false)}
          >
            Admin Login
          </Button>
        </Stack>
      </Drawer>
    </>
  );
}
