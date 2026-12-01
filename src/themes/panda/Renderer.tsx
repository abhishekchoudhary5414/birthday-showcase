'use client';

import React, { useState, useEffect } from 'react';
import './panda-globals.css';
import { toCapitalizedName } from '@/lib/name';
import styles from './panda.module.css';
import { BirthdayPageLoader } from './components/BirthdayPageLoader';
import { FloatingLeaves } from './components/FloatingLeaves';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Timeline } from './components/Timeline';
import { Gallery } from './components/Gallery';
import { RSVP } from './components/RSVP';
import { GiftRegistry } from './components/GiftRegistry';
import { Games } from './components/Games';
import { FortuneJar } from './components/FortuneJar';
import { WishWall } from './components/WishWall';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { MusicPlayer } from './components/MusicPlayer';
import { LiveStreamModal } from './components/LiveStreamModal';
import { InstagramFeed } from '@/components/public/InstagramFeed';

export interface PandaRendererProps {
  content: Record<string, unknown>;
  websiteId?: string;
  isPreview?: boolean;
}

export function PandaRenderer({ content, websiteId, isPreview }: PandaRendererProps) {
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [loadedContent, setLoadedContent] = useState<Record<string, unknown>>(content);
  const childName = toCapitalizedName(loadedContent.childName);

  useEffect(() => {
    if (isPreview) {
      setIsDataLoaded(true);
      return;
    }
    let cancelled = false;

    const loadEventData = async () => {
      try {
        const query = websiteId ? `?websiteId=${encodeURIComponent(websiteId)}` : '';
        const response = await fetch(`/api/event${query}`, { cache: 'no-store' });
        if (!response.ok) throw new Error(`Event data request failed: ${response.status}`);

        const data = await response.json();
        if (!cancelled && data?.event) {
          setLoadedContent((current) => ({
            ...current,
            ...Object.fromEntries(
              Object.entries(data.event).filter(([, value]) => value !== undefined && value !== null && value !== '')
            ),
          }));
        }
      } catch (error) {
        console.error('Failed to load Panda website data:', error);
      } finally {
        if (!cancelled) setIsDataLoaded(true);
      }
    };

    loadEventData();
    return () => {
      cancelled = true;
    };
  }, [websiteId]);

  return (
    <main className={styles['panda-birthday-app']}>
      {isPreview && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 9999,
            background: '#1e3a23',
            color: '#ffffff',
            textAlign: 'center',
            padding: '6px 12px',
            fontSize: '13px',
            fontWeight: 600,
          }}
        >
          Preview Mode — Showing draft configuration
        </div>
      )}
      <BirthdayPageLoader childName={childName} isReady={isDataLoaded} />
      <FloatingLeaves />
      <Navbar />
      <LiveStreamModal />
      <Hero
        initialEvent={{
          childName,
          turningAge: String(loadedContent.age || '1'),
          eventTitle: String(loadedContent.tagline || '1st Birthday Party'),
          eventDate: String(loadedContent.eventDate || '2026-12-20'),
          eventDateIso: String(loadedContent.eventDate || '2026-12-20'),
          eventTime: String(loadedContent.eventTime || '17:00'),
          venueName: String(loadedContent.venueName || ''),
          venueAddress: String(loadedContent.venueAddress || ''),
          childPhotoUrl: isPreview
            ? 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=800&q=80'
            : String(
                loadedContent.childPhotoUrl ||
                  'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=800&q=80'
              ),
        }}
      />
      <About isPreview={isPreview} />
      <Timeline isPreview={isPreview} />
      <Gallery websiteId={websiteId} isPreview={isPreview} />
      <InstagramFeed
        hashtag={String(loadedContent.instagramHashtag || loadedContent.hashtag || '#birthday')}
        baseHref={typeof window === 'undefined' ? '' : window.location.pathname.replace(/\/$/, '')}
        themeSlug="panda-theme"
        limit={4}
      />
      <RSVP websiteId={websiteId} />
      <GiftRegistry
        limit={isPreview ? 7 : 4}
        showAllLink={true}
        websiteId={websiteId}
        isPreview={isPreview}
        gifts={content.gifts as any}
        childName={childName}
        age={Number(loadedContent.age || 1)}
      />
      <Games
        websiteId={websiteId}
        quizQuestions={content.quizQuestions as { q: string; a?: string; options?: string[]; answer?: number }[]}
      />
      <FortuneJar />
      <WishWall websiteId={websiteId} />
      <Contact />
      <Footer />
      <MusicPlayer />
    </main>
  );
}
