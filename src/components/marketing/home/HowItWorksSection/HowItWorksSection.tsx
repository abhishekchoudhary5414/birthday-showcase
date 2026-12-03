'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import CelebrationIcon from '@mui/icons-material/Celebration';
import PaletteIcon from '@mui/icons-material/Palette';
import EditNoteIcon from '@mui/icons-material/EditNote';
import ForwardToInboxIcon from '@mui/icons-material/ForwardToInbox';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import CakeIcon from '@mui/icons-material/Cake';
import PetsIcon from '@mui/icons-material/Pets';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import ToysIcon from '@mui/icons-material/Toys';
import StarIcon from '@mui/icons-material/Star';
import FavoriteIcon from '@mui/icons-material/Favorite';
import MusicNoteIcon from '@mui/icons-material/MusicNote';
import IcecreamIcon from '@mui/icons-material/Icecream';
import CardGiftcardIcon from '@mui/icons-material/CardGiftcard';
import EmojiEmotionsIcon from '@mui/icons-material/EmojiEmotions';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import PlaceIcon from '@mui/icons-material/Place';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import CheckIcon from '@mui/icons-material/Check';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import styles from './HowItWorksSection.module.css';

type CSSVars = React.CSSProperties & Record<`--${string}`, string | number>;

/* ------------------------------------------------------------------ */
/* Step previews: small live mock-ups shown inside the browser frame   */
/* ------------------------------------------------------------------ */

const THEMES = [
  { name: 'Space Party', icon: RocketLaunchIcon, from: '#5ec8f2', to: '#3b2150' },
  { name: 'Birthday Bash', icon: CakeIcon, from: '#ff6b9d', to: '#f59e0b' },
  { name: 'Puppy Pals', icon: PetsIcon, from: '#10b981', to: '#5ec8f2' },
  { name: 'Magic Night', icon: AutoAwesomeIcon, from: '#8b5cf6', to: '#ff6b9d' },
];

function ThemePreview() {
  const [selected, setSelected] = useState(1);
  return (
    <div>
      <p className={styles.previewLabel}>Choose a look</p>
      <div className={styles.themes}>
        {THEMES.map((t, i) => {
          const Icon = t.icon;
          const on = selected === i;
          return (
            <button
              key={t.name}
              type="button"
              aria-pressed={on}
              className={`${styles.theme} ${on ? styles.themeOn : ''}`}
              style={{ '--from': t.from, '--to': t.to } as CSSVars}
              onClick={() => setSelected(i)}
            >
              <Icon className={styles.themeIcon} />
              <span>{t.name}</span>
              {on && (
                <span className={styles.themeCheck} aria-hidden>
                  <CheckIcon fontSize="inherit" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function PersonalizePreview() {
  return (
    <div>
      <div className={styles.banner}>
        <CakeIcon className={styles.bannerIcon} />
        <div>
          <span className={styles.bannerSmall}>You’re invited to</span>
          <strong className={styles.bannerTitle}>
            Mia turns 7!<span className={styles.caret} aria-hidden />
          </strong>
        </div>
      </div>
      <ul className={styles.fields}>
        <li><CalendarMonthIcon fontSize="small" /> Sat, 14 June at 3 PM</li>
        <li><PlaceIcon fontSize="small" /> Sunny Park Pavilion</li>
        <li><PhotoCameraIcon fontSize="small" /> 12 memories added</li>
      </ul>
    </div>
  );
}

const GUESTS = [
  { name: 'Aarav & family', status: 'Going', tone: 'var(--success)' },
  { name: 'Grandma Rose', status: 'Going', tone: 'var(--success)' },
  { name: 'Uncle Dev', status: 'Maybe', tone: 'var(--warning)' },
  { name: 'Priya', status: 'Going', tone: 'var(--success)' },
];

function InvitePreview() {
  const [sent, setSent] = useState(false);
  return (
    <div>
      <div className={styles.inviteHead}>
        <span className={styles.inviteIcon}><ForwardToInboxIcon fontSize="small" /></span>
        <div>
          <strong>Guest list</strong>
          <small>9 of 12 have replied</small>
        </div>
        <button type="button" className={styles.sendBtn} onClick={() => setSent((s) => !s)}>
          {sent ? 'Sent' : 'Send invites'}
        </button>
      </div>
      <div className={styles.meter} aria-hidden><span /></div>
      <ul className={styles.guests}>
        {GUESTS.map((g) => (
          <li key={g.name}>
            <span className={styles.avatar} aria-hidden>{g.name[0]}</span>
            <span>{g.name}</span>
            <em style={{ '--tone': g.tone } as CSSVars}>{g.status}</em>
          </li>
        ))}
      </ul>
    </div>
  );
}

const CONFETTI = [
  { x: '12%', y: '18%', c: 'var(--secondary)', d: '0s' },
  { x: '82%', y: '14%', c: 'var(--accent)', d: '.2s' },
  { x: '22%', y: '72%', c: 'var(--warning)', d: '.4s' },
  { x: '88%', y: '66%', c: 'var(--success)', d: '.1s' },
  { x: '50%', y: '8%', c: 'var(--primary)', d: '.3s' },
  { x: '8%', y: '46%', c: 'var(--accent)', d: '.5s' },
  { x: '92%', y: '40%', c: 'var(--secondary)', d: '.35s' },
];

function PublishPreview() {
  const [copied, setCopied] = useState(false);
  const link = 'yourparty.site/mia-turns-7';
  const copy = () => {
    try {
      void navigator.clipboard?.writeText(`https://${link}`);
    } catch {
      /* clipboard unavailable */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };
  return (
    <div className={styles.live}>
      {CONFETTI.map((c, i) => (
        <i key={i} className={styles.confetti} style={{ left: c.x, top: c.y, background: c.c, animationDelay: c.d }} />
      ))}
      <span className={styles.rocket}><RocketLaunchIcon fontSize="inherit" /></span>
      <strong className={styles.liveTitle}>Your party is live!</strong>
      <div className={styles.linkPill}>
        <span>{link}</span>
        <button type="button" onClick={copy} aria-label="Copy link">
          {copied ? <CheckIcon fontSize="small" /> : <ContentCopyIcon fontSize="small" />}
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

const STEPS = [
  { id: 'theme', title: 'Pick a theme', desc: 'Explore the collection and find the look that matches their personality.', color: 'var(--secondary)', icon: PaletteIcon, url: 'yourparty.site/themes', Preview: ThemePreview },
  { id: 'edit', title: 'Make it yours', desc: 'Add names, dates, photos, party details, and favorite memories.', color: 'var(--primary)', icon: EditNoteIcon, url: 'yourparty.site/mia-turns-7/edit', Preview: PersonalizePreview },
  { id: 'invite', title: 'Invite your guests', desc: 'Connect your inbox and share RSVPs and celebration updates.', color: 'var(--warning)', icon: ForwardToInboxIcon, url: 'yourparty.site/mia-turns-7/guests', Preview: InvitePreview },
  { id: 'publish', title: 'Publish & celebrate', desc: 'Go live with one memorable link and enjoy the special day.', color: 'var(--accent)', icon: RocketLaunchIcon, url: 'yourparty.site/mia-turns-7', Preview: PublishPreview },
];

// d = parallax depth (px at full pointer travel), dur = float duration
const FLOATERS = [
  { icon: CakeIcon, top: '9%', left: '5%', size: 54, color: 'var(--secondary)', d: 50, dur: 7, r: -12 },
  { icon: StarIcon, top: '16%', left: '44%', size: 30, color: 'var(--warning)', d: -35, dur: 5, r: 14, hide: true },
  { icon: MusicNoteIcon, top: '12%', left: '92%', size: 40, color: 'var(--accent)', d: 60, dur: 6, r: 10 },
  { icon: CardGiftcardIcon, top: '48%', left: '2%', size: 44, color: 'var(--primary)', d: -45, dur: 8, r: 8, hide: true },
  { icon: IcecreamIcon, top: '84%', left: '8%', size: 46, color: 'var(--secondary)', d: 40, dur: 6.5, r: -8 },
  { icon: EmojiEmotionsIcon, top: '88%', left: '46%', size: 38, color: 'var(--warning)', d: -55, dur: 7.5, r: 12, hide: true },
  { icon: EmojiEventsIcon, top: '82%', left: '93%', size: 48, color: 'var(--warning)', d: 45, dur: 5.5, r: -10 },
  { icon: FavoriteIcon, top: '52%', left: '96%', size: 32, color: 'var(--secondary)', d: -60, dur: 6, r: 14, hide: true },
  { icon: ToysIcon, top: '30%', left: '1%', size: 34, color: 'var(--accent)', d: 35, dur: 9, r: -14, hide: true },
  { icon: CelebrationIcon, top: '70%', left: '52%', size: 30, color: 'var(--secondary)', d: -30, dur: 6, r: 6, hide: true },
];

const STEP_MS = 5500;
const TICK_MS = 60;

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export function HowItWorksSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const rafRef = useRef<number | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const [hovering, setHovering] = useState(false);
  const [focused, setFocused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const paused = hovering || focused || userPaused || reduced;

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => setProgress((p) => p + (TICK_MS / STEP_MS) * 100), TICK_MS);
    return () => window.clearInterval(id);
  }, [paused]);

  useEffect(() => {
    if (progress >= 100) {
      setActive((a) => (a + 1) % STEPS.length);
      setProgress(0);
    }
  }, [progress]);

  const select = useCallback((i: number) => {
    setActive(i);
    setProgress(0);
  }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const next = ['ArrowDown', 'ArrowRight'].includes(e.key) ? 1 : ['ArrowUp', 'ArrowLeft'].includes(e.key) ? -1 : 0;
    if (!next) return;
    e.preventDefault();
    const i = (active + next + STEPS.length) % STEPS.length;
    select(i);
    tabRefs.current[i]?.focus();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = sectionRef.current;
    if (!el || e.pointerType === 'touch' || reduced) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      el.style.setProperty('--mx', x.toFixed(3));
      el.style.setProperty('--my', y.toFixed(3));
    });
  };

  const current = STEPS[active];
  const Preview = current.Preview;

  return (
    <section id="how-it-works" ref={sectionRef} className={styles.section} onPointerMove={onPointerMove}>
      {/* ---------- decorative background ---------- */}
      <div className={styles.bg} aria-hidden>
        <span className={`${styles.blob} ${styles.blobA}`} />
        <span className={`${styles.blob} ${styles.blobB}`} />
        <span className={`${styles.blob} ${styles.blobC}`} />
        <span className={styles.dots} />
        <span className={`${styles.ring} ${styles.ringA}`} />
        <span className={`${styles.ring} ${styles.ringB}`} />
        <svg className={styles.squiggle} viewBox="0 0 1200 200" preserveAspectRatio="none">
          <path d="M0 120 C 150 20, 250 220, 400 110 S 650 10, 800 110 S 1050 210, 1200 90" />
        </svg>
        {FLOATERS.map((f, i) => {
          const Icon = f.icon;
          return (
            <span
              key={i}
              className={`${styles.floater} ${f.hide ? styles.hideSm : ''}`}
              style={{ top: f.top, left: f.left, fontSize: f.size, color: f.color, '--d': f.d } as CSSVars}
            >
              <span
                className={styles.floaterInner}
                style={{ '--dur': `${f.dur}s`, '--r': `${f.r}deg`, animationDelay: `${i * -0.7}s` } as CSSVars}
              >
                <Icon fontSize="inherit" />
              </span>
            </span>
          );
        })}
      </div>

      <div className={styles.container}>
        <div
          className={styles.layout}
          onPointerEnter={() => setHovering(true)}
          onPointerLeave={() => setHovering(false)}
          onFocus={() => setFocused(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocused(false);
          }}
        >
          {/* ---------- left: heading + steps ---------- */}
          <div className={styles.left}>
            <span className={styles.chip}>
              <CelebrationIcon fontSize="small" /> Simple from start to celebration
            </span>
            <h2 className={styles.heading}>
              Your party website in
              <span className={styles.headingAccent}>four easy steps</span>
            </h2>
            <p className={styles.lead}>From the first photo to the final RSVP, we make it simple.</p>

            <div className={styles.steps} role="tablist" aria-label="How it works" aria-orientation="vertical" onKeyDown={onKeyDown}>
              {STEPS.map((s, i) => {
                const Icon = s.icon;
                const on = i === active;
                return (
                  <button
                    key={s.id}
                    ref={(el) => {
                      tabRefs.current[i] = el;
                    }}
                    id={`hiw-tab-${s.id}`}
                    role="tab"
                    type="button"
                    aria-selected={on}
                    aria-controls="hiw-panel"
                    tabIndex={on ? 0 : -1}
                    className={`${styles.step} ${on ? styles.stepActive : ''}`}
                    style={{ '--c': s.color } as CSSVars}
                    onClick={() => select(i)}
                  >
                    <span className={styles.badge}>
                      <Icon />
                      <span className={styles.num}>{i + 1}</span>
                    </span>
                    <span className={styles.stepText}>
                      <span className={styles.stepTitle}>{s.title}</span>
                      <span className={styles.descWrap}>
                        <span className={styles.desc}>{s.desc}</span>
                      </span>
                    </span>
                    <span className={styles.progress} aria-hidden>
                      <span className={styles.progressBar} style={{ transform: `scaleX(${on ? progress / 100 : 0})` }} />
                    </span>
                  </button>
                );
              })}
            </div>

            {!reduced && (
              <button type="button" className={styles.playBtn} onClick={() => setUserPaused((p) => !p)}>
                {userPaused ? <PlayArrowIcon fontSize="small" /> : <PauseIcon fontSize="small" />}
                {userPaused ? 'Play tour' : 'Pause tour'}
              </button>
            )}
          </div>

          {/* ---------- right: live preview ---------- */}
          <div className={styles.stage} style={{ '--c': current.color } as CSSVars}>
            <span className={styles.stageGlow} aria-hidden />
            <span className={`${styles.sticker} ${styles.stickerA}`} aria-hidden>
              <FavoriteIcon fontSize="inherit" /> 12 going
            </span>
            <span className={`${styles.sticker} ${styles.stickerB}`} aria-hidden>
              <StarIcon fontSize="inherit" /> Looks great!
            </span>
            <div className={styles.browser}>
              <div className={styles.chrome} aria-hidden>
                <span className={styles.lights}><i /><i /><i /></span>
                <span className={styles.urlPill}>{current.url}</span>
              </div>
              <div key={current.id} id="hiw-panel" role="tabpanel" aria-labelledby={`hiw-tab-${current.id}`} className={styles.body}>
                <Preview />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}