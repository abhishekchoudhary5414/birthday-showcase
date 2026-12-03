import React from 'react';
import { Avatar, Box, Card, CardContent, Chip, Container, Grid2 as Grid, Stack, Typography } from '@mui/material';
import CakeIcon from '@mui/icons-material/Cake';
import styles from './TestimonialsSection.module.css';

const TESTIMONIALS = [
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
];

export function TestimonialsSection() {
  return (
    <Box className={styles.section}>
      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
        <Stack spacing={2} alignItems="center" textAlign="center" mb={{ xs: 5, md: 6 }}>
          <Chip
            icon={<CakeIcon />}
            label="Real family celebrations"
            sx={{ bgcolor: '#fff', color: '#c026d3', border: '1px solid rgba(192,38,211,.18)', height: 38, px: 0.8, fontWeight: 800 }}
          />
          <Typography component="h2" className={styles.heading}>
            Loved by families,
            <Box component="span" className={styles.headingAccent}>
              remembered forever
            </Box>
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 610, lineHeight: 1.75 }}>
            Parents use BirthdayShowcase to turn special moments into celebrations everyone can share.
          </Typography>
        </Stack>

        <Grid container spacing={3}>
          {TESTIMONIALS.map((item) => (
            <Grid key={item.name} size={{ xs: 12, md: 4 }}>
              <Card className={styles.card}>
                <CardContent sx={{ p: 0, height: '100%', display: 'flex', flexDirection: 'column', '&:last-child': { pb: 0 } }}>
                  <Typography variant="body2" color="text.secondary" lineHeight={1.75} sx={{ flexGrow: 1, mb: 2.5 }}>
                    &ldquo;{item.quote}&rdquo;
                  </Typography>
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <Avatar sx={{ width: 44, height: 44, bgcolor: item.tint, color: item.color, fontWeight: 800 }}>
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
  );
}
