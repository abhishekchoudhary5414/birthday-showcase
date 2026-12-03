'use client';

import React, { useEffect, useState } from 'react';
import { Calendar, Clock, Heart, MapPin, Sparkles } from 'lucide-react';
import { PartyPanda } from './PandaIllustrations';
import { Countdown } from './Countdown';
import styles from './Hero.module.css';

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
    eventTitle: initialEvent?.eventTitle || '1st Birthday Party',
    childName: initialEvent?.childName || 'Birthday Star',
    turningAge: initialEvent?.turningAge || '1',
    eventDate: initialEvent?.eventDate || 'Saturday, Dec 12, 2026',
    eventDateIso: initialEvent?.eventDateIso || '2026-12-12',
    eventTime: initialEvent?.eventTime || '3:30 PM – 7:30 PM',
    venueName: initialEvent?.venueName || 'Bamboo Garden Pavilion',
    venueAddress: initialEvent?.venueAddress || '',
    venueCity: initialEvent?.venueCity || '',
    childPhotoUrl:
      initialEvent?.childPhotoUrl ||
      'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=800&q=80',
  });
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    fetch('/api/event')
      .then((res) => res.json())
      .then((data) => {
        if (data?.event) {
          setEventData((prev) => ({
            ...prev,
            ...data.event,
            childPhotoUrl: data.event.childPhotoUrl || prev.childPhotoUrl,
          }));
        }
      })
      .catch(() => {});
  }, []);

  const venueLine = [eventData.venueName, eventData.venueCity].filter(Boolean).join(', ') || 'Celebration Venue';

  return (
    <section id="home" className={styles.heroSection}>
      <div className={styles.balloonLayer} aria-hidden="true">
        <span className={`${styles.balloon} ${styles.balloonOne}`}>🎈</span>
        <span className={`${styles.balloon} ${styles.balloonTwo}`}>🎈</span>
        <span className={`${styles.balloon} ${styles.balloonThree}`}>🎈</span>
        <span className={`${styles.balloon} ${styles.balloonFour}`}>🎈</span>
        <span className={`${styles.birthdayItem} ${styles.itemCake}`}>🎂</span>
        <span className={`${styles.birthdayItem} ${styles.itemGift}`}>🎁</span>
      </div>

      <div className={styles.container}>
        <div className={styles.leftCol}>
          <span className={styles.badge}>
            <Sparkles size={15} /> You&apos;re Invited to a Panda Celebration
          </span>

          <h1 className={styles.title}>
            {eventData.childName}&apos;s
            <span className={styles.titleHighlight}>{eventData.eventTitle}</span>
          </h1>

          <p className={styles.subtitle}>
            Join us for laughter, birthday cake, bamboo games, and joyful memories as we celebrate together!
          </p>

          <div className={styles.detailsCard}>
            <div className={styles.detailRow}>
              <Calendar size={18} className={styles.detailIcon} />
              <span>{eventData.eventDate}</span>
            </div>
            <div className={styles.detailRow}>
              <Clock size={18} className={styles.detailIcon} />
              <span>{eventData.eventTime}</span>
            </div>
            <div className={styles.detailRow}>
              <MapPin size={18} className={styles.detailIcon} />
              <span>{venueLine}</span>
            </div>
          </div>

          <div className={styles.ctaRow}>
            <a href="#rsvp" className={styles.primaryBtn}>
              <Heart size={16} /> RSVP Now
            </a>
            <a href="#gallery" className={styles.secondaryBtn}>
              View Gallery
            </a>
          </div>
        </div>

        <div className={styles.rightCol}>
          <div className={styles.photoFrame}>
            <img
              src={
                imgError
                  ? 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=800&q=80'
                  : eventData.childPhotoUrl
              }
              alt={eventData.childName || 'Birthday Star'}
              className={styles.childPhoto}
              onError={() => setImgError(true)}
            />
            <div className={styles.pandaSticker}>
              <PartyPanda />
            </div>
          </div>

          <div className={styles.countdownWrap}>
            <Countdown targetDate={eventData.eventDateIso || '2026-12-12'} />
          </div>
        </div>
      </div>
    </section>
  );
};
