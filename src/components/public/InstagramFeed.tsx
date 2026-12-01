'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Box, Tab, Tabs } from '@mui/material';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded';
import { ExternalLink, Instagram, Images } from 'lucide-react';

interface Post {
  id: string;
  media_url?: string;
  thumbnail_url?: string;
  permalink?: string;
  caption?: string;
  media_type?: string;
  timestamp?: string;
}

interface Props {
  hashtag?: string;
  baseHref: string;
  themeSlug: string;
  limit?: number;
  fullPage?: boolean;
}

export function InstagramFeed({ hashtag = '#birthday', baseHref, themeSlug, limit = 4, fullPage = false }: Props) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [visibleCount, setVisibleCount] = useState(fullPage ? 8 : limit);
  const [postView, setPostView] = useState<'top' | 'recent'>('recent');

  useEffect(() => {
    setVisibleCount(fullPage ? 8 : limit);
  }, [postView, fullPage, limit]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setPosts([]);
    setMessage('');
    const cleanTag = hashtag.trim().replace(/^#+/, '') || 'birthday';
    fetch(`/api/instagram?hashtag=${encodeURIComponent(cleanTag)}&limit=${fullPage ? 100 : limit}&view=${postView}&t=${Date.now()}`, {
      signal: controller.signal,
      cache: 'no-store',
    })
      .then((res) => res.json())
      .then((data) => {
        setPosts(Array.isArray(data.posts) ? data.posts : []);
        setMessage(data.message || '');
      })
      .catch((error) => {
        if (error.name !== 'AbortError') setMessage('Instagram posts could not be loaded right now.');
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [hashtag, limit, fullPage, postView]);

  const isPanda = themeSlug === 'panda-theme';
  const palette = isPanda
    ? { dark: '#294B35', green: '#789B63', pale: '#EDF3E8', gold: '#D9B66F' }
    : { dark: '#5B2148', green: '#C66A9A', pale: '#F8ECF4', gold: '#D6A85F' };

  const cutoff = Date.now() - 24 * 60 * 60 * 1000;
  const filteredPosts = postView === 'recent'
    ? posts.filter((post) => post.timestamp && new Date(post.timestamp).getTime() >= cutoff)
    : posts;

  return (
    <section style={{ padding: fullPage ? '64px 20px 80px' : '88px 20px', background: isPanda ? '#FFF9EF' : 'linear-gradient(180deg,#fff 0%,#fbf5fa 100%)' }}>
      <div style={{ maxWidth: 1180, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 38 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: palette.dark, background: palette.pale, borderRadius: 999, padding: '8px 14px', fontWeight: 800, fontSize: 12, letterSpacing: '.08em' }}>
            <Instagram size={16} /> CELEBRATION MOMENTS
          </span>
          <h2 style={{ margin: '14px 0 8px', color: palette.dark, fontFamily: 'Fredoka, Quicksand, sans-serif', fontSize: 'clamp(28px,5vw,44px)' }}>
            Moments tagged {hashtag.startsWith('#') ? hashtag : `#${hashtag}`}
          </h2>
          <p style={{ color: '#748076', margin: 0 }}>Share the joy and add your favorite memories to Instagram.</p>
        </div>

        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 4 }}>
          <Tabs
            value={postView}
            onChange={(_, value: 'top' | 'recent') => {
              if (value === postView) return;
              setVisibleCount(fullPage ? 8 : limit);
              setPosts([]);
              setLoading(true);
              setPostView(value);
            }}
            sx={{
              minHeight: 48,
              p: 0.5,
              borderRadius: 999,
              bgcolor: '#fff',
              border: `1px solid ${palette.green}33`,
              boxShadow: '0 8px 24px rgba(41,75,53,.08)',
              '& .MuiTabs-indicator': { height: '100%', borderRadius: 999, bgcolor: palette.dark, zIndex: 0 },
              '& .MuiTab-root': { minHeight: 40, px: 2.5, borderRadius: 999, color: palette.dark, textTransform: 'none', fontWeight: 800, zIndex: 1 },
              '& .Mui-selected': { color: '#fff !important' },
            }}
          >
            <Tab value="top" icon={<StarRoundedIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="Top Posts" />
            <Tab value="recent" icon={<ScheduleRoundedIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="Recent · 24 Hours" />
          </Tabs>
        </Box>

        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(210px,1fr))', gap: 18 }}>
            {[0, 1, 2, 3].slice(0, fullPage ? 8 : limit).map((item) => (
              <div key={item} style={{ aspectRatio: '1', borderRadius: 22, background: 'linear-gradient(110deg,#eef1ea 25%,#f8faf6 45%,#eef1ea 65%)', backgroundSize: '220% 100%', animation: 'instagramPulse 1.4s infinite' }} />
            ))}
          </div>
        ) : posts.length > 0 ? (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(210px,1fr))', gap: 18 }}>
              {(fullPage ? filteredPosts.slice(0, visibleCount) : filteredPosts.slice(0, limit)).map((post) => (
                <a
                  key={post.id}
                  href={post.permalink || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ position: 'relative', aspectRatio: '1', overflow: 'hidden', borderRadius: 20, background: palette.pale, boxShadow: '0 14px 34px rgba(41,75,53,.11)', textDecoration: 'none' }}
                >
                  {(post.thumbnail_url || post.media_url) ? (
                    <img src={post.thumbnail_url || post.media_url} alt={post.caption || 'Birthday Instagram moment'} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                  ) : (
                    <div style={{ height: '100%', display: 'grid', placeItems: 'center', color: palette.dark }}><Images size={32} /></div>
                  )}
                  <span style={{ position: 'absolute', inset: 'auto 10px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderRadius: 12, background: 'rgba(20,35,25,.72)', color: '#fff', backdropFilter: 'blur(8px)', padding: '8px 10px', fontSize: 11 }}>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '78%' }}>{post.caption || 'View on Instagram'}</span>
                    <ExternalLink size={14} />
                  </span>
                </a>
              ))}
            </div>

            {fullPage ? (
              visibleCount < posts.length && (
                <div style={{ textAlign: 'center', marginTop: 32 }}>
                  <button
                    type="button"
                    onClick={() => setVisibleCount((count) => Math.min(count + 8, posts.length))}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 9, padding: '13px 22px', borderRadius: 999, border: 0, background: palette.dark, color: '#fff', fontWeight: 800, boxShadow: `0 10px 24px ${palette.dark}33`, cursor: 'pointer' }}
                  >
                    <Instagram size={17} /> Show 8 More
                  </button>
                </div>
              )
            ) : (
              <div style={{ textAlign: 'center', marginTop: 32 }}>
                <Link href={`${baseHref}/hashtag`} style={{ display: 'inline-flex', alignItems: 'center', gap: 9, padding: '13px 22px', borderRadius: 999, background: palette.dark, color: '#fff', fontWeight: 800, boxShadow: `0 10px 24px ${palette.dark}33`, textDecoration: 'none' }}>
                  <Instagram size={17} /> Show More
                </Link>
              </div>
            )}
          </>
        ) : (
          <div style={{ minHeight: 220, display: 'grid', placeItems: 'center', borderRadius: 24, border: `1px dashed ${palette.green}55`, color: '#748076', textAlign: 'center', padding: 24 }}>
            <div><Instagram size={34} style={{ marginBottom: 8, color: palette.green }} /><br />{message || `No posts found for ${hashtag}.`}</div>
          </div>
        )}
      </div>
      <style>{`@keyframes instagramPulse{to{background-position:-220% 0}}`}</style>
    </section>
  );
}
