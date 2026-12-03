'use client';

import React, { useEffect, useRef, useState } from 'react';
import CakeIcon from '@mui/icons-material/Cake';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';
import StarIcon from '@mui/icons-material/Star';
import CloudIcon from '@mui/icons-material/Cloud';
import TouchAppIcon from '@mui/icons-material/TouchApp';
import CardGiftcardIcon from '@mui/icons-material/CardGiftcard';
import styles from './TestimonialsSection.module.css';

type CSSVars = React.CSSProperties & Record<`--${string}`, string | number>;

const TESTIMONIALS = [
  {
    name: 'Emily Rodriguez',
    role: 'Panda theme customer',
    quote: 'The interactive games kept the kids entertained, and sharing the website with family was effortless.',
    color: 'var(--secondary)',
    on: 'var(--secondary-foreground)',
  },
  {
    name: 'Sarah Mitchell',
    role: 'Princess theme customer',
    quote: 'The magical entrance made my daughter feel like the star of the party. It was beautiful and so easy to personalize.',
    color: 'var(--primary)',
    on: 'var(--primary-foreground)',
  },
  {
    name: 'James Wilson',
    role: 'Parent & event planner',
    quote: 'We organized photos, RSVPs, and every party detail in one place. It made planning feel effortless.',
    color: 'var(--accent)',
    on: 'var(--primary)',
  },
];

// Slots inside the bouquet (percent of its box). The SVG strings are drawn to match
// these positions in a 360 x 300 viewBox.
const BALLOONS = [
  { left: '5%', top: '22%', dur: 5.6, delay: 0 },
  { left: '35%', top: '4%', dur: 6.4, delay: -1.5 },
  { left: '65%', top: '22%', dur: 5.1, delay: -3 },
];

const SHARDS = Array.from({ length: 16 }, (_, i) => ({ a: i * 22.5, dist: 70 + (i % 4) * 24 }));

const CONFETTI = Array.from({ length: 18 }, (_, i) => ({
  left: `${(i * 37 + 7) % 100}%`,
  delay: -((i * 1.3) % 12),
  dur: 9 + (i % 5) * 2.2,
  w: 6 + (i % 3) * 3,
  tone: i % 4,
  rot: (i * 47) % 360,
}));

const CLOUDS = [
  { top: '9%', size: 150, dur: 90, delay: -20 },
  { top: '27%', size: 100, dur: 70, delay: -50 },
  { top: '64%', size: 130, dur: 110, delay: -70 },
];

const STARS = [
  { top: '14%', left: '30%', delay: 0 },
  { top: '8%', left: '62%', delay: -1.2 },
  { top: '34%', left: '90%', delay: -2.4 },
  { top: '72%', left: '16%', delay: -0.6 },
  { top: '20%', left: '6%', delay: -1.8 },
];

type Phase = { i: number; kind: 'popped' | 'inflate' } | null;

export function TestimonialsSection() {
  const n = TESTIMONIALS.length;
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const timers = useRef<number[]>([]);

  const [active, setActive] = useState(1);
  const [phase, setPhase] = useState<Phase>(null);
  const [burstKey, setBurstKey] = useState(0);
  const [pops, setPops] = useState(0);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((t) => window.clearTimeout(t));
  }, []);

  const pop = (i: number) => {
    setBurstKey((k) => k + 1);
    setPops((p) => p + 1);
    setPhase({ i, kind: 'popped' });
    timers.current.push(
      window.setTimeout(() => {
        setPhase({ i, kind: 'inflate' });
        timers.current.push(window.setTimeout(() => setPhase(null), 750));
      }, 1000),
    );
  };

  const onBalloon = (i: number) => {
    if (phase) return;
    if (i !== active) setActive(i);
    else pop(i);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const i = (active + step + n) % n;
    setActive(i);
    tabRefs.current[i]?.focus();
  };

  const current = TESTIMONIALS[active];

  return (
    <section id="testimonials" className={styles.section} style={{ '--c': current.color } as CSSVars}>
      {/* ---------- scene: sky, clouds, stars, confetti, hills ---------- */}
      <div className={styles.scene} aria-hidden>
        <span className={styles.wash} />
        <span className={styles.dots} />

        {CLOUDS.map((c, i) => (
          <span
            key={i}
            className={styles.cloud}
            style={{ top: c.top, fontSize: c.size, animationDuration: `${c.dur}s`, animationDelay: `${c.delay}s` }}
          >
            <CloudIcon fontSize="inherit" />
          </span>
        ))}

        {STARS.map((s, i) => (
          <span key={i} className={styles.star} style={{ top: s.top, left: s.left, animationDelay: `${s.delay}s` }}>
            <StarIcon fontSize="inherit" />
          </span>
        ))}

        {CONFETTI.map((p, i) => (
          <i
            key={i}
            className={`${styles.piece} ${styles[`tone${p.tone}` as 'tone0']}`}
            style={{
              left: p.left,
              width: p.w,
              height: p.w * 1.6,
              animationDuration: `${p.dur}s`,
              animationDelay: `${p.delay}s`,
              '--rot': `${p.rot}deg`,
            } as CSSVars}
          />
        ))}

        <svg className={styles.hills} viewBox="0 0 1440 220" preserveAspectRatio="none" focusable="false">
          <path className={styles.hillBack} d="M0 120 C 240 40, 480 40, 720 110 S 1200 190, 1440 80 V220 H0 Z" />
          <path className={styles.hillFront} d="M0 170 C 260 110, 520 120, 760 165 S 1200 215, 1440 150 V220 H0 Z" />
        </svg>
      </div>

      <div className={styles.container}>
        <div className={styles.layout}>
          {/* ---------- heading ---------- */}
          <header className={styles.head}>
            <span className={styles.tag}>
              <CakeIcon fontSize="small" /> Real family celebrations
            </span>
            <h2 className={styles.heading}>
              Loved by families,
              <span className={styles.headingAccent}>remembered forever</span>
            </h2>
            <p className={styles.lead}>
              Parents use BirthdayShowcase to turn special moments into celebrations everyone can share.
            </p>
          </header>

          {/* ---------- bouquet ---------- */}
          <div className={styles.bouquetWrap}>
            <div className={styles.bouquet} role="tablist" aria-label="Customer reviews" onKeyDown={onKeyDown}>
              <svg className={styles.strings} viewBox="0 0 360 300" preserveAspectRatio="none" aria-hidden focusable="false">
                <path d="M72 206 C 74 245, 150 250, 180 282" />
                <path d="M180 152 C 178 200, 182 240, 180 282" />
                <path d="M288 206 C 286 245, 210 250, 180 282" />
              </svg>
              <span className={styles.weight} aria-hidden>
                <CardGiftcardIcon fontSize="inherit" />
              </span>

              {TESTIMONIALS.map((t, i) => {
                const b = BALLOONS[i];
                const on = i === active;
                const popped = phase?.i === i && phase.kind === 'popped';
                const inflating = phase?.i === i && phase.kind === 'inflate';
                return (
                  <div
                    key={t.name}
                    className={styles.slot}
                    style={{
                      left: b.left,
                      top: b.top,
                      zIndex: on ? 3 : 1,
                      animationDuration: `${b.dur}s`,
                      animationDelay: `${b.delay}s`,
                      '--c': t.color,
                      '--on': t.on,
                    } as CSSVars}
                  >
                    <button
                      ref={(el) => {
                        tabRefs.current[i] = el;
                      }}
                      id={`tst-tab-${i}`}
                      role="tab"
                      type="button"
                      aria-selected={on}
                      aria-controls="tst-panel"
                      aria-label={on ? `${t.name}. Press to pop the balloon.` : `Read ${t.name}’s review`}
                      tabIndex={on ? 0 : -1}
                      className={`${styles.balloon} ${on ? styles.balloonOn : ''} ${popped ? styles.popped : ''} ${inflating ? styles.inflate : ''}`}
                      onClick={() => onBalloon(i)}
                    >
                      <span className={styles.initial}>{t.name[0]}</span>
                      <span className={styles.name}>{t.name.split(' ')[0]}</span>
                    </button>

                    {popped && (
                      <span key={burstKey} className={styles.burst} aria-hidden>
                        <span className={styles.shockwave} />
                        <b className={styles.popText}>Pop!</b>
                        {SHARDS.map((s, k) => (
                          <i key={k} style={{ '--a': `${s.a}deg`, '--dist': s.dist } as CSSVars} />
                        ))}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <p className={styles.hint}>
              <TouchAppIcon fontSize="small" />
              {pops === 0 ? 'Tap a balloon to read. Tap it again to pop it!' : `Balloons popped: ${pops}`}
            </p>
          </div>

          {/* ---------- quote ---------- */}
          <figure
            key={current.name}
            id="tst-panel"
            role="tabpanel"
            aria-labelledby={`tst-tab-${active}`}
            className={styles.quoteBlock}
          >
            <FormatQuoteIcon className={styles.bigQuote} aria-hidden />
            <blockquote className={styles.quote}>{current.quote}</blockquote>
            <figcaption className={styles.caption}>
              <span className={styles.stars} role="img" aria-label="5 out of 5 stars">
                {[0, 1, 2, 3, 4].map((s) => (
                  <StarIcon key={s} fontSize="inherit" />
                ))}
              </span>
              <strong>{current.name}</strong>
              <span className={styles.role}>{current.role}</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}