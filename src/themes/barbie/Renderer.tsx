'use client';

import React, { useState } from 'react';
import './barbie-globals.css';
import { toCapitalizedName } from '@/lib/name';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import AboutSection from './components/AboutSection';
import TimelineSection from './components/TimelineSection';
import RoyalCelebrationSection from './components/RoyalCelebrationSection';
import RoyalInvitation from './components/RoyalInvitation';
import InteractiveExperiences from './components/InteractiveExperiences';
import GamesSection from './components/GamesSection';
import GallerySection from './components/GallerySection';
import GiftRegistrySection from './components/GiftRegistrySection';
import WishWallSection from './components/WishWallSection';
import RSVPSection from './components/RSVPSection';
import LiveStreamSection from './components/LiveStreamSection';
import ContactVenueSection from './components/ContactVenueSection';
import Footer from './components/Footer';
import MusicPlayer from './components/MusicPlayer';
import MagicWandEffect from './components/MagicWandEffect';
import FlyingPrincesses from './components/FlyingPrincesses';
import MagicalPrincessEntrance from './components/MagicalPrincessEntrance';
import { InstagramFeed } from '@/components/public/InstagramFeed';

export interface BarbieRendererProps {
  content: Record<string, unknown>;
  websiteId?: string;
  isPreview?: boolean;
}

export function BarbieRenderer({ content, websiteId, isPreview }: BarbieRendererProps) {
  const celebrantName = toCapitalizedName(content.celebrantName || content.childName, 'Princess Aurelia');
  const celebrantPhoto = String(
    content.celebrantPhoto || content.childPhotoUrl || '/themes/barbie/princess-aurelia.jpg'
  );
  const enableEntrance = Boolean(content.enableEntrance ?? true);

  const [showEntrance, setShowEntrance] = useState<boolean>(enableEntrance);
  const [hasEntered, setHasEntered] = useState<boolean>(!enableEntrance);

  const handleEnterKingdom = () => {
    setHasEntered(true);
  };

  const handleReplayEntrance = () => {
    setHasEntered(false);
    setShowEntrance(true);
  };

  return (
    <>
      {isPreview && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 10000,
            background: '#831843',
            color: '#fde68a',
            textAlign: 'center',
            padding: '6px 12px',
            fontSize: '13px',
            fontWeight: 600,
          }}
        >
          Preview Mode — Showing draft configuration
        </div>
      )}

      {showEntrance && (
        <MagicalPrincessEntrance
          onEnter={handleEnterKingdom}
          onClose={() => setShowEntrance(false)}
          celebrantPhoto={celebrantPhoto}
          celebrantName={celebrantName}
        />
      )}

      {hasEntered && (
        <button
          onClick={handleReplayEntrance}
          style={{
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            zIndex: 9999,
            padding: '8px 16px',
            borderRadius: '30px',
            background: 'linear-gradient(135deg, rgba(59, 7, 100, 0.9), rgba(107, 33, 168, 0.9))',
            color: '#FDE68A',
            border: '1px solid rgba(253, 230, 138, 0.5)',
            boxShadow: '0 4px 18px rgba(0,0,0,0.4), 0 0 12px rgba(253, 230, 138, 0.3)',
            fontSize: '13px',
            letterSpacing: '1px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
          title="Replay Enchanted Kingdom Entrance"
        >
          <span>✨</span> Replay Royal Entrance
        </button>
      )}

      <main style={{ position: 'relative', minHeight: '100vh', opacity: 1 }}>
        <FlyingPrincesses />
        <MagicWandEffect />
        <MusicPlayer />
        <Navbar />
        <HeroSection
          celebrantPhoto={celebrantPhoto}
          celebrantName={celebrantName}
          eventDate={String(content.eventDate || '2026-12-28')}
          eventTime={String(content.eventTime || '18:00')}
          timezone={String(content.timezone || '+05:30')}
          venueName={String(content.venueName || 'Grand Crystal Palace Pavilion')}
        />
        <AboutSection celebrantName={celebrantName} />
        <TimelineSection />
        <RoyalCelebrationSection />
        <RoyalInvitation
          celebrantName={celebrantName}
          eventDate={String(content.eventDate || '2026-12-28')}
          eventTime={String(content.eventTime || '18:00')}
          venueName={String(content.venueName || 'The Grand Crystal Palace Pavilion')}
          venueAddress={String(content.venueAddress || 'Royal Gardens, Lavender Valley')}
          dressCode={String(content.dressCode || 'Lavender, Rose Gold, or Imperial Ball Attire. Tiara & crowns welcome!')}
        />
        <InteractiveExperiences />
        <GamesSection
          websiteId={websiteId}
          quizQuestions={content.quizQuestions as { q: string; a: string }[]}
        />
        <GallerySection websiteId={websiteId} isPreview={isPreview} />
        <InstagramFeed
          hashtag={String(content.instagramHashtag || content.hashtag || '#birthday')}
          baseHref={typeof window === 'undefined' ? '' : window.location.pathname.replace(/\/$/, '')}
          themeSlug="barbie-theme"
          limit={4}
        />
        <GiftRegistrySection
          websiteId={websiteId}
          gifts={content.gifts as any}
          isPreview={isPreview}
        />
        <WishWallSection websiteId={websiteId} />
        <RSVPSection websiteId={websiteId} />
        <LiveStreamSection />
        <ContactVenueSection />
        <Footer />
      </main>
    </>
  );
}
