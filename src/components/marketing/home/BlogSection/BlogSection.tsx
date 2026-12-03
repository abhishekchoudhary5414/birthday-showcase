import React from 'react';
import Link from 'next/link';
import { Box, Button, Card, CardActions, CardContent, CardMedia, Chip, Container, Grid2 as Grid, Stack, Typography } from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import styles from './BlogSection.module.css';

const POSTS = [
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
];

export function BlogSection() {
  return (
    <Box id="blog" className={styles.section}>
      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', md: 'flex-end' }} spacing={3} mb={{ xs: 4, md: 5 }}>
          <Box>
            <Chip
              icon={<AutoAwesomeIcon />}
              label="Ideas for a memorable celebration"
              sx={{ bgcolor: '#fff1f7', color: '#c026d3', border: '1px solid rgba(192,38,211,.18)', height: 38, px: 0.8, mb: 2, fontWeight: 800 }}
            />
            <Typography component="h2" className={styles.heading}>
              Party planning from
              <Box component="span" className={styles.headingAccent}>
                our celebration blog
              </Box>
            </Typography>
          </Box>
          <Button component={Link} href="/blog" variant="outlined" size="large" sx={{ borderRadius: 99, px: 3, borderColor: '#d8b4fe', color: '#7e22ce', flexShrink: 0 }}>
            View all articles
          </Button>
        </Stack>

        <Grid container spacing={3}>
          {POSTS.map((post) => (
            <Grid key={post.title} size={{ xs: 12, md: 4 }}>
              <Card className={styles.card}>
                <CardMedia component="img" height="220" image={post.image} alt="" sx={{ objectFit: 'cover', bgcolor: '#fdf2f8' }} />
                <CardContent sx={{ flexGrow: 1, p: { xs: 2.5, sm: 3 } }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1} mb={1.5}>
                    <Chip size="small" label={post.tag} sx={{ bgcolor: `${post.color}12`, color: post.color, fontWeight: 800 }} />
                    <Typography variant="caption" color="text.secondary" noWrap>
                      {post.date}
                    </Typography>
                  </Stack>
                  <Typography gutterBottom sx={{ fontFamily: 'var(--font-fredoka), Fredoka, sans-serif', fontWeight: 800, fontSize: '1.25rem', lineHeight: 1.25 }}>
                    {post.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" lineHeight={1.75}>
                    {post.excerpt}
                  </Typography>
                </CardContent>
                <CardActions sx={{ px: { xs: 2.5, sm: 3 }, pb: 2.5 }}>
                  <Button component={Link} href="/blog" endIcon={<ExpandMoreIcon sx={{ transform: 'rotate(-90deg)' }} />} sx={{ px: 0, color: post.color, fontWeight: 800 }}>
                    Read article
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
}
