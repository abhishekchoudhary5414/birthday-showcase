'use client';

import styles from './Hero.module.css';

import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Clock, Heart, Sparkles, Star } from 'lucide-react';
import { PartyPanda, FloatingPandaWithBalloons, BambooStalkDecoration } from './PandaIllustrations';
import { Countdown } from './Countdown';

interface EventData {
  eventTitle?: string;
  childName?: string;
  turningAge?: string;
  eventDate?: string;
  eventDateIso?: string;
  eventTime?: string;
  venueName?: string;
  venueAddress?: string;
  venueCity?: string;
  childPhotoUrl?: string;
}

export const Hero: React.FC<{ initialEvent?: EventData }> = ({ initialEvent }) => {
  const [eventData, setEventData] = useState<EventData>({
    eventTitle: initialEvent?.eventTitle || "1st Birthday Party",
    childName: initialEvent?.childName || 'Birthday Star',
    turningAge: initialEvent?.turningAge || '1',
    eventDate: initialEvent?.eventDate || 'Saturday, Dec 12, 2026',
    eventDateIso: initialEvent?.eventDateIso || '2026-12-12',
    eventTime: initialEvent?.eventTime || '3:30 PM – 7:30 PM CST',
    venueName: initialEvent?.venueName || '',
    venueAddress: initialEvent?.venueAddress || '',
    venueCity: initialEvent?.venueCity || '',
    childPhotoUrl:
      initialEvent?.childPhotoUrl ||
      'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=800&q=80',
  });
  const [imgError, setImgError] = useState(false);
  const [isPhotoLoading, setIsPhotoLoading] = useState(true);

  useEffect(() => {
    // 1. Fetch public event settings
    fetch('/api/event')
      .then((res) => res.json())
      .then((data) => {
        if (data && data.event) {
          setEventData((prev) => ({
            ...prev,
            ...data.event,
            childPhotoUrl: data.event.childPhotoUrl || prev.childPhotoUrl,
          }));
        }
      })
      .catch((err) => {
        console.error('Failed to load event details in Hero component:', err);
      });

    // 2. Also query /api/photos to guarantee we get child_photo directly from drive_photos
    fetch('/api/photos')
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && Array.isArray(data.photos)) {
          const childPhoto = data.photos.find((p: any) => p.targetSection === 'child_photo');
          if (childPhoto) {
            const url = childPhoto.proxyUrl || childPhoto.directUrl || childPhoto.thumbnailLink;
            if (url) {
              setEventData((prev) => ({
                ...prev,
                childPhotoUrl: url,
              }));
            }
          }
        }
      })
      .catch((err) => console.warn('Could not query photos in Hero:', err))
      .finally(() => setIsPhotoLoading(false));
  }, []);

  const handleScrollToRSVP = (e: React.MouseEvent) => {
    e.preventDefault();
    const el = document.getElementById('rsvp');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleAddToCalendar = () => {
    const child = eventData.childName || 'Birthday Star';
    const title = encodeURIComponent(`${child}'s 1st Birthday - Panda & Bamboo Celebration`);
    const details = encodeURIComponent(`Join us for ${child}'s 1st Birthday party with panda games, bamboo treats, and unforgettable fun!`);
    const venue = [eventData.venueName, eventData.venueAddress, eventData.venueCity].filter(Boolean).join(', ') || 'Venue to be announced';
    const location = encodeURIComponent(venue);
    const googleCalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=20261212T203000Z/20261213T003000Z&details=${details}&location=${location}`;
    window.open(googleCalUrl, '_blank');
  };

  return (
    <section id="home" className={styles['hero-section']}>
      {/* Decorative Natural Bamboo Borders */}
      <div className={styles['bamboo-stalk-left']} aria-hidden="true">
        <BambooStalkDecoration height={500} />
      </div>
      <div className={styles['bamboo-stalk-right']} aria-hidden="true">
        <BambooStalkDecoration height={500} />
      </div>

      <div className={`container ${styles['hero-container'] || 'hero-container'}`}>
        {/* Floating Clouds & Nature Ambience */}
        <div className={`${styles['cloud'] || 'cloud'} ${styles['cloud-1'] || 'cloud-1'}`} aria-hidden="true" />
        <div className={`${styles['cloud'] || 'cloud'} ${styles['cloud-2'] || 'cloud-2'}`} aria-hidden="true" />

        <div className={styles['hero-grid']}>
          {/* Left Column: Greeting, Event Details, CTA & Countdown */}
          <div className={styles['hero-content']}>
            <div className={styles['hero-badge']}>
              <Sparkles size={16} color="var(--accent-gold)" />
              <span>Celebrating {eventData.turningAge || '1'} Wonderful Year of Smiles</span>
            </div>

            <h1 className={styles['hero-title']}>
              Welcome to Our Little {eventData.childName || 'Birthday Star'}&apos;s Birthday Party!
            </h1>

            <p className={styles['hero-subtitle']}>
              Let&apos;s celebrate a day filled with happiness, laughter, bamboo and unforgettable memories as <strong className={styles['child-name']}>{eventData.childName || 'Birthday Star'}</strong> turns <strong>{eventData.turningAge || '1'}</strong>!
            </p>

            {/* Countdown Timer */}
            <div className={styles['hero-countdown-box']}>
              <Countdown
                targetDate={`${eventData.eventDateIso || '2026-12-20'}T${(eventData.eventTime || '17:00').slice(0, 5)}:00`}
              />
            </div>

            {/* Call to Actions */}
            <div className={styles['hero-actions']}>
              <a href="#rsvp" onClick={handleScrollToRSVP} className="btn-primary">
                <Heart size={18} fill="#FFFFFF" />
                <span>RSVP to the Party</span>
              </a>

              <button
                type="button"
                onClick={handleAddToCalendar}
                className="btn-secondary"
                title="Add to Google Calendar"
              >
                <Calendar size={18} />
                <span>Add to Calendar</span>
              </button>
            </div>
          </div>

          {/* Right Column: Hero Visual with Large Featured Baby Photo & Animated Panda Friends */}
          <div className={styles['hero-visual']}>
            <div className={styles['panda-stage']}>
              {/* Outer Bamboo & Gold Halo */}
              <div className={styles['bamboo-halo']} />

              {/* Floating Balloon Panda floating top right */}
              <div className={styles['floating-balloon-panda']}>
                <FloatingPandaWithBalloons size={150} />
              </div>

              {/* Prominent Centerpiece: Large Baby Photo Frame */}
              <div className={`${styles['baby-featured-showcase'] || 'baby-featured-showcase'} floating-panda`}>
                {/* Decorative Panda Ears on Photo Frame */}
                <div className={styles['photo-panda-ears']} aria-hidden="true">
                  <div className={`${styles['ear'] || 'ear'} ${styles['ear-left'] || 'ear-left'}`} />
                  <div className={`${styles['ear'] || 'ear'} ${styles['ear-right'] || 'ear-right'}`} />
                  {/* Mini Party Crown / Hat between ears */}
                  <div className={styles['photo-crown']}>👑</div>
                </div>

                <div className={styles['baby-photo-large-frame']}>
                  {eventData.childPhotoUrl && !imgError ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={eventData.childPhotoUrl}
                      alt={`Birthday Star ${eventData.childName || 'Birthday Star'}`}
                      className={styles['baby-photo-large-img']}
                      onError={() => {
                        console.warn('Hero image failed to load, falling back to proxy URL');
                        // If it's a direct Google Drive link or failed, fallback to proxy
                        const match = eventData.childPhotoUrl?.match(/\/d\/([a-zA-Z0-9_-]+)/);
                        if (match && match[1] && !eventData.childPhotoUrl?.includes('/api/photos/')) {
                          setEventData((prev) => ({
                            ...prev,
                            childPhotoUrl: `/api/photos/${match[1]}`,
                          }));
                        } else {
                          setImgError(true);
                        }
                      }}
                    />
                  ) : (
                    <div style={{
                      width: '100%',
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'radial-gradient(circle, #f3f9ee 0%, #e2eedb 100%)',
                      position: 'relative'
                    }}>
                      <PartyPanda size={150} />
                      <span style={{
                        position: 'absolute',
                        bottom: '18px',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        color: 'var(--deep-forest-green, #294b35)',
                        background: 'rgba(255,255,255,0.85)',
                        padding: '3px 12px',
                        borderRadius: '12px',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.06)'
                      }}>
                        {eventData.childName || 'Birthday Star'}
                      </span>
                    </div>
                  )}
                  <div className={styles['photo-inner-sparkle']}>
                    <Sparkles size={18} color="#FFD700" />
                  </div>
                </div>

                {/* Prominent Name & Age Ribbon Badge */}
                <div className={styles['baby-showcase-badge']}>
                  <div className={styles['badge-star-icon']}>
                    <Star size={15} fill="var(--accent-gold)" color="var(--accent-gold)" />
                  </div>
                  <div className={styles['badge-text-group']}>
                    <span className={styles['badge-name']}>{eventData.childName || 'Birthday Star'}</span>
                    <span className={styles['badge-age']}>Turning {eventData.turningAge || '1'} Year Old! 🎂</span>
                  </div>
                </div>
              </div>

              {/* Party Panda Mascot sitting beside the photo */}
              <div className={styles['side-party-panda']}>
                <PartyPanda size={190} />
              </div>

              {/* Floating celebratory party tags */}
              <div className={`${styles['floating-pill'] || 'floating-pill'} ${styles['pill-party'] || 'pill-party'}`}>
                <span>🎂 Bamboo Cake Smash!</span>
              </div>
              <div className={`${styles['floating-pill'] || 'floating-pill'} ${styles['pill-games'] || 'pill-games'}`}>
                <span>🎈 Games &amp; Joy</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
