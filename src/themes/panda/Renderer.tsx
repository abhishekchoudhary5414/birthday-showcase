'use client';

import React, { useState, useEffect } from 'react';
import './panda-globals.css';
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

export interface PandaRendererProps {
  content: Record<string, unknown>;
  websiteId?: string;
  isPreview?: boolean;
}

export function PandaRenderer({ content, websiteId, isPreview }: PandaRendererProps) {
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const childName = String(content.childName || 'Birthday Star');

  useEffect(() => {
    const timer = setTimeout(() => setIsDataLoaded(true), 350);
    return () => clearTimeout(timer);
  }, []);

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
          childName: String(content.childName || 'Birthday Star'),
          turningAge: String(content.age || '1'),
          eventTitle: String(content.tagline || '1st Birthday Party'),
          eventDate: String(content.eventDate || '2026-12-20'),
          eventDateIso: String(content.eventDate || '2026-12-20'),
          eventTime: String(content.eventTime || '17:00'),
          venueName: String(content.venueName || ''),
          venueAddress: String(content.venueAddress || ''),
          childPhotoUrl: String(content.childPhotoUrl || ''),
        }}
      />
      <About />
      <Timeline />
      <Gallery />
      <RSVP websiteId={websiteId} />
      <GiftRegistry limit={4} showAllLink={true} />
      <Games
        websiteId={websiteId}
        quizQuestions={content.quizQuestions as { q: string; a?: string; options?: string[]; answer?: number }[]}
      />
      <FortuneJar />
      <WishWall />
      <Contact />
      <Footer />
      <MusicPlayer />
    </main>
  );
}
