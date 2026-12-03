import React from 'react';
import { Accordion, AccordionDetails, AccordionSummary, Box, Chip, Container, Stack, Typography } from '@mui/material';
import CelebrationIcon from '@mui/icons-material/Celebration';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import styles from './FaqSection.module.css';

const FAQS = [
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
    a: 'Secure checkout is available through Razorpay & Stripe for domestic and international credit and debit cards.',
  },
];

export function FaqSection() {
  return (
    <Box id="faq" className={styles.section}>
      <Container maxWidth="md" sx={{ position: 'relative', zIndex: 1 }}>
        <Stack spacing={2} alignItems="center" textAlign="center" mb={{ xs: 4, md: 5 }}>
          <Chip
            icon={<CelebrationIcon />}
            label="Helpful answers"
            sx={{ bgcolor: '#fff', color: '#c026d3', border: '1px solid rgba(192,38,211,.18)', height: 38, px: 0.8, fontWeight: 800 }}
          />
          <Typography component="h2" className={styles.heading}>
            Questions about your
            <Box component="span" className={styles.headingAccent}>
              celebration website?
            </Box>
          </Typography>
        </Stack>

        <Stack spacing={1.5}>
          {FAQS.map((faq) => (
            <Accordion key={faq.q} elevation={0} disableGutters className={styles.accordion}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ px: { xs: 2.25, sm: 3 }, py: 1.25 }}>
                <Typography sx={{ fontFamily: 'var(--font-fredoka), Fredoka, sans-serif', fontWeight: 800, fontSize: { xs: '1rem', sm: '1.05rem' } }}>
                  {faq.q}
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ px: { xs: 2.25, sm: 3 }, pb: 3, pt: 0, borderTop: '1px solid rgba(100,116,139,.08)' }}>
                <Typography variant="body2" color="text.secondary" sx={{ pt: 2, lineHeight: 1.75 }}>
                  {faq.a}
                </Typography>
              </AccordionDetails>
            </Accordion>
          ))}
        </Stack>
      </Container>
    </Box>
  );
}
