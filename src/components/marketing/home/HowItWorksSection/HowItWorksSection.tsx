import React from 'react';
import { Box, Card, CardContent, Chip, Container, Grid2 as Grid, Stack, Typography } from '@mui/material';
import CelebrationIcon from '@mui/icons-material/Celebration';
import styles from './HowItWorksSection.module.css';

const STEPS = [
  { step: '01', title: 'Pick a theme', desc: 'Explore the collection and find the look that matches their personality.', color: '#ec4899', tint: '#fff1f7' },
  { step: '02', title: 'Make it yours', desc: 'Add names, dates, photos, party details, and favorite memories.', color: '#6c5ce7', tint: '#f5f3ff' },
  { step: '03', title: 'Invite your guests', desc: 'Connect your inbox and share RSVPs and celebration updates.', color: '#f59e0b', tint: '#fffbeb' },
  { step: '04', title: 'Publish & celebrate', desc: 'Go live with one memorable link and enjoy the special day.', color: '#38bdf8', tint: '#eff6ff' },
];

export function HowItWorksSection() {
  return (
    <Box id="how-it-works" className={styles.section}>
      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
        <Stack spacing={2} alignItems="center" textAlign="center" mb={{ xs: 5, md: 6 }}>
          <Chip
            icon={<CelebrationIcon />}
            label="Simple from start to celebration"
            sx={{ bgcolor: '#fff', color: '#c026d3', border: '1px solid rgba(192,38,211,.18)', height: 38, px: 0.8, fontWeight: 800 }}
          />
          <Typography component="h2" className={styles.heading}>
            Your party website in
            <Box component="span" className={styles.headingAccent}>
              four easy steps
            </Box>
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 610, lineHeight: 1.75 }}>
            From the first photo to the final RSVP, we make it simple.
          </Typography>
        </Stack>

        <Grid container spacing={{ xs: 3, md: 2.5 }} alignItems="stretch">
          {STEPS.map((s) => (
            <Grid key={s.step} size={{ xs: 12, sm: 6, md: 3 }}>
              <Card className={styles.stepCard}>
                <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
                  <Box className={styles.stepBadge} sx={{ bgcolor: s.tint, color: s.color }}>
                    {s.step}
                  </Box>
                  <Typography gutterBottom className={styles.stepTitle}>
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
  );
}
