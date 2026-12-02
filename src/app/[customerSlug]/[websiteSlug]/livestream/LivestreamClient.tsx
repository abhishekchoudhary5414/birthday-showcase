'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  Clock3,
  Copy,
  ExternalLink,
  Play,
  Radio,
  Share2,
  Sparkles,
} from 'lucide-react';
import { Navbar } from '@/themes/panda/components/Navbar';
import { Footer } from '@/themes/panda/components/Footer';
import '@/themes/panda/panda-globals.css';
import styles from './livestream.module.css';

import BarbieNavbar from '@/themes/barbie/components/Navbar';
import BarbieFooter from '@/themes/barbie/components/Footer';
import '@/themes/barbie/barbie-globals.css';

interface Props {
  websiteId: string;
  customerSlug: string;
  websiteSlug: string;
  childName: string;
  streamTitle: string;
  streamUrl: string;
  enabled: boolean;
  eventDate: string;
  eventTime: string;
  venueName: string;
  isBarbie?: boolean;
}

export default function LivestreamClient(props: Props) {
  const [copied, setCopied] = useState(false);
  const [liveStatus, setLiveStatus] = useState(props.enabled ? 'SCHEDULED' : 'DISABLED');
  const [liveVideoId, setLiveVideoId] = useState('');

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

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const res = await fetch(`/api/livestream/public?websiteId=${encodeURIComponent(props.websiteId)}`, { cache: 'no-store' });
        const data = await res.json();
        if (!active) return;
        if (res.ok && data.livestream) {
          setLiveStatus(String(data.livestream.status || 'SCHEDULED'));
          setLiveVideoId(String(data.livestream.youtubeVideoId || ''));
        } else {
          setLiveStatus('DISABLED');
          setLiveVideoId('');
        }
      } catch {
        // Keep the waiting state when polling is temporarily unavailable.
      }
    };
    refresh();
    const timer = window.setInterval(refresh, 15000);
    return () => { active = false; window.clearInterval(timer); };
  }, [props.websiteId]);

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
    <div className={`${styles.page} ${props.isBarbie ? styles.barbiePage : ''}`}>
      {props.isBarbie ? (
        <BarbieNavbar baseHref={baseHref} />
      ) : (
        <Navbar baseHref={baseHref} childName={props.childName} turningAge="1" />
      )}

      <main className={styles.main}>
        <div className={styles.decorLeft}>{props.isBarbie ? '👑' : '🌿'}</div>
        <div className={styles.decorRight}>{props.isBarbie ? '✨' : '🐼'}</div>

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

            {liveStatus === 'LIVE' && liveVideoId ? (
              <div className={styles.videoWrap}>
                <iframe
                  src={`https://www.youtube.com/embed/${liveVideoId}?autoplay=0&rel=0`}
                  title={props.streamTitle}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            ) : liveStatus === 'ENDED' ? (
              <div className={styles.endedState}>
                <h2>This live stream has ended.</h2>
                {props.streamUrl && <a href={props.streamUrl} target="_blank" rel="noopener noreferrer"><span>Watch on YouTube</span><ExternalLink size={14} /></a>}
              </div>
            ) : (
              <div className={styles.previewPanel}>
                <div className={styles.previewGlow} />
                <div className={styles.previewContent}>
                  <div className={styles.previewEmojis}>{props.isBarbie ? '👑 ' : '🐼 '}<span>{props.isBarbie ? '🏰' : '🎂'}</span></div>
                  <h2>{props.isBarbie ? 'Royal Live Broadcast Starting Soon!' : 'Live Broadcast Starting Soon!'}</h2>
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
        </div>
      </main>

      {props.isBarbie ? <BarbieFooter /> : <Footer />}
    </div>
  );
}
