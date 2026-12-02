'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Box, Stack, Typography } from '@mui/material';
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
  const [recentPosts, setRecentPosts] = useState<Post[]>([]);
  const [topPosts, setTopPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [visibleCount, setVisibleCount] = useState(fullPage ? 8 : limit);

  useEffect(() => {
    setVisibleCount(fullPage ? 8 : limit);
  }, [fullPage, limit]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setRecentPosts([]);
    setTopPosts([]);
    setMessage('');
    const cleanTag = hashtag.trim().replace(/^#+/, '') || 'birthday';
    const maxLimit = fullPage ? 100 : limit;
    Promise.all([
      fetch(`/api/instagram?hashtag=${encodeURIComponent(cleanTag)}&limit=${maxLimit}&view=recent&t=${Date.now()}`, {
        signal: controller.signal,
        cache: 'no-store',
      }).then((res) => res.json()),
      fetch(`/api/instagram?hashtag=${encodeURIComponent(cleanTag)}&limit=${maxLimit}&view=top&t=${Date.now()}`, {
        signal: controller.signal,
        cache: 'no-store',
      }).then((res) => res.json()),
    ])
      .then(([recentData, topData]) => {
        const cutoff = Date.now() - 24 * 60 * 60 * 1000;
        const rawRecent = Array.isArray(recentData.posts) ? recentData.posts : [];
        setRecentPosts(rawRecent.filter((p: Post) => p.timestamp && new Date(p.timestamp).getTime() >= cutoff));
        setTopPosts(Array.isArray(topData.posts) ? topData.posts : []);
        setMessage(recentData.message || topData.message || '');
      })
      .catch((error) => {
        if (error.name !== 'AbortError') setMessage('Instagram posts could not be loaded right now.');
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [hashtag, limit, fullPage]);

  const isPanda = themeSlug === 'panda-theme';
  const palette = isPanda
    ? { dark: '#294B35', green: '#789B63', pale: '#EDF3E8', gold: '#D9B66F' }
    : { dark: '#5B2148', green: '#C66A9A', pale: '#F8ECF4', gold: '#D6A85F' };

  const combinedPosts = React.useMemo(() => {
    const seen = new Set<string>();
    const merged: Post[] = [];
    for (const p of [...recentPosts, ...topPosts]) {
      if (!seen.has(p.id)) {
        seen.add(p.id);
        merged.push(p);
      }
    }
    return merged;
  }, [recentPosts, topPosts]);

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

        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(210px,1fr))', gap: 18 }}>
            {[0, 1, 2, 3].slice(0, fullPage ? 8 : limit).map((item) => (
              <div key={item} style={{ aspectRatio: '1', borderRadius: 22, background: 'linear-gradient(110deg,#eef1ea 25%,#f8faf6 45%,#eef1ea 65%)', backgroundSize: '220% 100%', animation: 'instagramPulse 1.4s infinite' }} />
            ))}
          </div>
        ) : combinedPosts.length > 0 ? (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(210px,1fr))', gap: 18 }}>
              {combinedPosts.slice(0, fullPage ? visibleCount : limit).map((post) => (
                <a
                  key={post.id}
                  href={post.permalink || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: 'block', borderRadius: 22, overflow: 'hidden', background: '#fff', border: `1px solid ${palette.green}22`, boxShadow: '0 10px 26px rgba(41,75,53,.08)', textDecoration: 'none', color: 'inherit' }}
                >
                  <div style={{ aspectRatio: '1', background: palette.pale }}>
                    {(post.thumbnail_url || post.media_url) && <img src={post.thumbnail_url || post.media_url} alt={post.caption || 'Instagram post'} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
                  </div>
                  {post.caption && (
                    <div style={{ padding: '12px 14px', fontSize: 13, color: '#475569', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {post.caption}
                    </div>
                  )}
                </a>
              ))}
            </div>

            {fullPage ? (
              visibleCount < combinedPosts.length && (
                <div style={{ textAlign: 'center', marginTop: 32 }}>
                  <button
                    type="button"
                    onClick={() => setVisibleCount((count) => Math.min(count + 8, combinedPosts.length))}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 9, padding: '13px 22px', borderRadius: 999, border: 0, background: palette.dark, color: '#fff', fontWeight: 800, boxShadow: `0 10px 24px ${palette.dark}33`, cursor: 'pointer' }}
                  >
                    <Instagram size={17} /> Show 8 More
                  </button>
                </div>
              )
            ) : (
              baseHref && (
                <div style={{ textAlign: 'center', marginTop: 32 }}>
                  <Link href={`${baseHref}/hashtag`} style={{ display: 'inline-flex', alignItems: 'center', gap: 9, padding: '13px 22px', borderRadius: 999, background: palette.dark, color: '#fff', fontWeight: 800, boxShadow: `0 10px 24px ${palette.dark}33`, textDecoration: 'none' }}>
                    <Instagram size={17} /> Show More
                  </Link>
                </div>
              )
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
