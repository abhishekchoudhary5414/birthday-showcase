'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CalendarDays,
  Clock3,
  Copy,
  ExternalLink,
  Gift,
  Heart,
  ImageIcon,
  Play,
  Radio,
  Share2,
  Sparkles,
  Gamepad2,
  Check,
} from 'lucide-react';
import { Navbar } from '@/themes/panda/components/Navbar';
import { Footer } from '@/themes/panda/components/Footer';
import '@/themes/panda/panda-globals.css';
import styles from './livestream.module.css';

interface Props {
  customerSlug: string;
  websiteSlug: string;
  childName: string;
  streamTitle: string;
  streamUrl: string;
  enabled: boolean;
  eventDate: string;
  eventTime: string;
  venueName: string;
}

export default function LivestreamClient(props: Props) {
  const [copied, setCopied] = useState(false);
  const baseHref = `/${props.customerSlug}/${props.websiteSlug}`;

  const dateLabel = useMemo(() => {
    if (!props.eventDate) return 'Celebration schedule coming soon';
    const date = new Date(`${props.eventDate}T${props.eventTime || '12:00'}:00`);
    if (Number.isNaN(date.getTime())) return props.eventDate;
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
    }).format(date);
  }, [props.eventDate, props.eventTime]);

  const timeLabel = useMemo(() => {
    if (!props.eventTime) return '';
    const date = new Date(`${props.eventDate || '2026-12-12'}T${props.eventTime}:00`);
    if (Number.isNaN(date.getTime())) return props.eventTime;
    return new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(date);
  }, [props.eventDate, props.eventTime]);

  const shareStream = async () => {
    const shareData = {
      title: props.streamTitle,
      text: `Join ${props.childName}'s live birthday celebration!`,
      url: window.location.href,
    };
    try {
      if (navigator.share) await navigator.share(shareData);
      else {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      }
    } catch {
      // User cancelled native sharing.
    }
  };

  const copyStream = async () => {
    await navigator.clipboard?.writeText(window.location.href).catch(() => undefined);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className={styles.page}>
      <Navbar baseHref={baseHref} childName={props.childName} turningAge="1" />

      <main className={styles.main}>
        <div className={styles.decorLeft}>🌿</div>
        <div className={styles.decorRight}>🐼</div>

        <header className={styles.heroHeader}>
          <div className={styles.liveBadge}><Radio size={14} /> Live Celebration</div>
          <h1>{props.streamTitle}</h1>
          <p>Join {props.childName}&apos;s magical birthday celebration from anywhere in the world.</p>
        </header>

        <div className={styles.layout}>
          <section className={styles.streamCard}>
            <div className={styles.streamTopline}>
              <div className={styles.scheduleText}>
                <CalendarDays size={18} />
                <span><strong>Stream scheduled</strong> · {dateLabel}{timeLabel ? ` · ${timeLabel}` : ''}</span>
              </div>
              <div className={styles.statuses}>
                <span>Status:</span>
                <b className={props.enabled ? styles.goLive : styles.standby}>{props.enabled ? 'Live' : 'Standby'}</b>
                <b className={styles.ended}>Ended</b>
              </div>
            </div>

            {props.enabled && props.streamUrl ? (
              <div className={styles.videoWrap}>
                <iframe
                  src={props.streamUrl}
                  title={props.streamTitle}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className={styles.previewPanel}>
                <div className={styles.previewGlow} />
                <div className={styles.previewContent}>
                  <div className={styles.previewEmojis}>🐼 <span>🎂</span></div>
                  <h2>Live Broadcast Starting Soon!</h2>
                  <p>
                    The celebration will stream live on <strong>{dateLabel}</strong>{timeLabel ? ` at ${timeLabel}` : ''}
                    {props.venueName ? ` from ${props.venueName}` : ''}.
                  </p>
                  <div className={styles.startsAt}><Clock3 size={16} /> Starts: {dateLabel}{timeLabel ? ` · ${timeLabel}` : ''}</div>
                  {props.streamUrl && <button type="button" className={styles.previewButton} onClick={() => window.open(props.streamUrl, '_blank', 'noopener,noreferrer')}><Play size={17} fill="currentColor" /> Preview Live Feed</button>}
                </div>
              </div>
            )}

            <div className={styles.streamActions}>
              <span><Sparkles size={15} /> Tip: Share your blessings on the wish wall while streaming!</span>
              <div>
                <button type="button" onClick={copyStream}><Copy size={15} /> {copied ? 'Copied!' : 'Copy Link'}</button>
                <button type="button" onClick={shareStream}><Share2 size={15} /> Share Stream</button>
                {props.streamUrl && <a href={props.streamUrl} target="_blank" rel="noopener noreferrer"><span>Watch on YouTube</span><ExternalLink size={14} /></a>}
              </div>
            </div>
          </section>

          <aside className={styles.sidebar}>
            <section className={styles.sideCard}>
              <h2><CalendarDays size={18} /> Broadcast Program</h2>
              <div className={styles.programList}>
                {[
                  ['4:00 PM', 'Grand Panda Entrance', 'Welcoming Pepper and guests'],
                  ['4:45 PM', 'Bamboo Games & Fun', 'Music, rhymes, and kids performances'],
                  ['5:30 PM', 'Cake Cutting Ceremony', 'Happy Birthday and cake smash'],
                  ['6:15 PM', 'Wishes & Group Cheers', 'Sharing blessings with family and friends'],
                ].map(([time, title, description]) => (
                  <div className={styles.programItem} key={title}>
                    <time>{time}</time>
                    <div><strong>{title}</strong><span>{description}</span></div>
                  </div>
                ))}
              </div>
            </section>

            <section className={styles.sideCard}>
              <h2><Sparkles size={18} /> Party Quick Links</h2>
              <div className={styles.quickGrid}>
                <Link href={`${baseHref}/#wishes`}><Heart size={18} /> Send a Wish</Link>
                <Link href={`${baseHref}/#gifts`}><Gift size={18} /> Gift Registry</Link>
                <Link href={`${baseHref}/photos`}><ImageIcon size={18} /> Photo Gallery</Link>
                <Link href={`${baseHref}/#games`}><Gamepad2 size={18} /> Play Games</Link>
              </div>
            </section>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
