import React from 'react';
import Link from 'next/link';
import { Box, Button, Container, Stack, Typography } from '@mui/material';
import CakeIcon from '@mui/icons-material/Cake';
import CelebrationIcon from '@mui/icons-material/Celebration';
import styles from './FooterSection.module.css';

export function FooterSection() {
  return (
    <Box component="footer" className={styles.footer}>
      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
        <Box className={styles.grid}>
          <Box>
            <Stack direction="row" spacing={1.25} alignItems="center" mb={2.5}>
              <Box className={styles.brandBadge}>
                <CakeIcon />
              </Box>
              <Typography sx={{ fontFamily: 'var(--font-fredoka), Fredoka, sans-serif', fontWeight: 800, fontSize: '1.25rem' }}>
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
              sx={{ borderRadius: 99, px: 3, py: 1.25, bgcolor: '#ec4899', '&:hover': { bgcolor: '#db2777' } }}
            >
              Find a birthday theme
            </Button>
          </Box>

          <Stack spacing={1.5}>
            <Typography sx={{ fontFamily: 'var(--font-fredoka), Fredoka, sans-serif', fontWeight: 800, mb: 0.5 }}>
              Explore
            </Typography>
            {[
              ['Themes', '/#themes'],
              ['Features', '/#features'],
              ['How it works', '/#how-it-works'],
            ].map(([label, href]) => (
              <Link key={href} href={href} className={styles.link}>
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
              <Link key={href} href={href} className={styles.link}>
                {label}
              </Link>
            ))}
          </Stack>
        </Box>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="space-between" alignItems="center" className={styles.bottomBar}>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,.52)' }}>
            © {new Date().getFullYear()} BirthdayShowcase. All rights reserved.
          </Typography>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,.52)' }}>
            Made for families, birthdays &amp; unforgettable moments •{' '}
            <Link href="/blog" style={{ color: '#c7d2fe', textDecoration: 'underline' }}>
              Read our Blog
            </Link>
          </Typography>
        </Stack>
      </Container>
    </Box>
  );
}
