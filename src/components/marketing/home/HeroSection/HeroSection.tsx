'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import CakeIcon from "@mui/icons-material/Cake";
import CelebrationIcon from "@mui/icons-material/Celebration";
import CardGiftcardIcon from "@mui/icons-material/CardGiftcard";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import FavoriteIcon from "@mui/icons-material/Favorite";
import PhotoLibraryIcon from "@mui/icons-material/PhotoLibrary";
import MusicNoteIcon from "@mui/icons-material/MusicNote";
import StarIcon from "@mui/icons-material/Star";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import IcecreamIcon from "@mui/icons-material/Icecream";
import BakeryDiningIcon from "@mui/icons-material/BakeryDining";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import styles from "./HeroSection.module.css";

/* ----------------------------- Types & props ----------------------------- */

export interface BirthdayHeroProps {
  /** Name of the birthday person */
  name?: string;
  /** Age they are turning */
  age?: number;
  /** Birthday month (1-12) */
  month?: number;
  /** Birthday day of month */
  day?: number;
  /** Called when the primary CTA is clicked */
  onPrimaryClick?: () => void;
  /** Called when the secondary CTA is clicked */
  onSecondaryClick?: () => void;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isToday: boolean;
}

interface Particle {
  id: number;
  originX: number;
  originY: number;
  x: number;
  y: number;
  rotate: number;
  color: string;
  size: number;
  round: boolean;
}

/* -------------------------------- Helpers -------------------------------- */

const CONFETTI_COLORS = [
  "#ff6b9d",
  "#ffb347",
  "#5ec8f2",
  "#7ed9a1",
  "#a78bfa",
  "#ffd93d",
];

const PHRASES = [
  "Beautiful websites for every birthday",
  "Create it in minutes",
  "Photos, wishes and memories",
  "Share one private link with everyone",
];

const BALLOONS = [
  { id: 0, left: 3, size: 64, delay: 0, duration: 17, color: "#ff6b9d" },
  { id: 1, left: 11, size: 46, delay: 4, duration: 21, color: "#ffb347" },
  { id: 2, left: 21, size: 54, delay: 8, duration: 19, color: "#5ec8f2" },
  { id: 3, left: 47, size: 40, delay: 2, duration: 23, color: "#a78bfa" },
  { id: 4, left: 63, size: 50, delay: 6, duration: 20, color: "#7ed9a1" },
  { id: 5, left: 78, size: 58, delay: 1, duration: 18, color: "#ffd93d" },
  { id: 6, left: 87, size: 44, delay: 9, duration: 22, color: "#ff6b9d" },
  { id: 7, left: 94, size: 60, delay: 3, duration: 19, color: "#5ec8f2" },
];

const FLAG_COUNT = 15;
const FLAG_COLORS = ["#ff6b9d", "#ffd93d", "#5ec8f2", "#7ed9a1", "#a78bfa", "#ffb347"];
const BUNTING = Array.from({ length: FLAG_COUNT }, (_, i) => {
  const t = i / (FLAG_COUNT - 1);
  return {
    left: t * 100,
    sag: 2 * t * (1 - t) * 40, // matches the quadratic curve of the SVG string
    color: FLAG_COLORS[i % FLAG_COLORS.length],
    delay: (i % 5) * 0.3,
  };
});

const SPARKLES = Array.from({ length: 16 }, (_, i) => ({
  top: 8 + ((i * 37) % 86),
  left: (i * 53) % 98,
  delay: (i % 8) * 0.55,
  size: 10 + (i % 4) * 4,
  color: FLAG_COLORS[i % FLAG_COLORS.length],
}));

const SPRINKLES = (seed: number, count: number) =>
  Array.from({ length: count }, (_, i) => ({
    left: 6 + ((i * 41 + seed * 17) % 88),
    top: 42 + ((i * 29 + seed * 11) % 46),
    rotate: (i * 67 + seed * 23) % 180,
    color: FLAG_COLORS[(i + seed) % FLAG_COLORS.length],
  }));

const SPRINKLES_1 = SPRINKLES(1, 16);
const SPRINKLES_2 = SPRINKLES(2, 12);

function getTimeLeft(month: number, day: number): TimeLeft {
  const now = new Date();
  const isToday = now.getMonth() === month - 1 && now.getDate() === day;

  let target = new Date(now.getFullYear(), month - 1, day);
  const startOfTomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  if (target < startOfTomorrow && !isToday) {
    target = new Date(now.getFullYear() + 1, month - 1, day);
  }

  const diff = Math.max(0, target.getTime() - now.getTime());
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff / 3_600_000) % 24),
    minutes: Math.floor((diff / 60_000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    isToday,
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

/* ------------------------------- Component ------------------------------- */

const HeroSection: React.FC<BirthdayHeroProps> = ({
  name = "Alex",
  age = 25,
  month = 12,
  day = 25,
  onPrimaryClick,
  onSecondaryClick,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const particleId = useRef(0);

  const [mounted, setMounted] = useState(false);
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isToday: false,
  });
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [wishes, setWishes] = useState(0);
  const [candlesLit, setCandlesLit] = useState(true);
  const [poppedIds, setPoppedIds] = useState<number[]>([]);
  const [popCount, setPopCount] = useState(0);

  /* Countdown tick */
  useEffect(() => {
    setMounted(true);
    setTimeLeft(getTimeLeft(month, day));
    const t = window.setInterval(() => setTimeLeft(getTimeLeft(month, day)), 1000);
    return () => window.clearInterval(t);
  }, [month, day]);

  /* Rotating phrase */
  useEffect(() => {
    const t = window.setInterval(
      () => setPhraseIndex((i) => (i + 1) % PHRASES.length),
      2800
    );
    return () => window.clearInterval(t);
  }, []);

  /* Mouse parallax (writes CSS vars directly — no re-render) */
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const el = sectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", (((e.clientX - rect.left) / rect.width - 0.5) * 2).toFixed(3));
    el.style.setProperty("--my", (((e.clientY - rect.top) / rect.height - 0.5) * 2).toFixed(3));
  }, []);

  const handleMouseLeave = useCallback(() => {
    const el = sectionRef.current;
    if (!el) return;
    el.style.setProperty("--mx", "0");
    el.style.setProperty("--my", "0");
  }, []);

  /* Confetti burst — originX/originY are in px relative to the section */
  const burst = useCallback((originX?: number, originY?: number, count = 48) => {
    const el = sectionRef.current;
    const rect = el?.getBoundingClientRect();
    const ox = originX ?? (rect ? rect.width * 0.72 : 400);
    const oy = originY ?? (rect ? Math.min(rect.height * 0.5, 420) : 300);

    const batch: Particle[] = Array.from({ length: count }, () => {
      const angle = Math.random() * Math.PI * 2;
      const dist = 70 + Math.random() * 200;
      return {
        id: particleId.current++,
        originX: ox,
        originY: oy,
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist - 70,
        rotate: Math.random() * 720 - 360,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        size: 7 + Math.random() * 8,
        round: Math.random() > 0.65,
      };
    });
    setParticles((p) => [...p, ...batch]);
    window.setTimeout(() => {
      const ids = new Set(batch.map((b) => b.id));
      setParticles((p) => p.filter((x) => !ids.has(x.id)));
    }, 1900);
  }, []);

  const popBalloon = (e: React.MouseEvent<HTMLButtonElement>, id: number) => {
    if (poppedIds.includes(id)) return;
    const rect = sectionRef.current?.getBoundingClientRect();
    const target = e.currentTarget.getBoundingClientRect();
    if (rect) {
      burst(target.left + target.width / 2 - rect.left, target.top + target.height * 0.4 - rect.top, 24);
    }
    setPoppedIds((p) => [...p, id]);
    setPopCount((c) => c + 1);
    // balloon floats back in after a few seconds
    window.setTimeout(() => setPoppedIds((p) => p.filter((x) => x !== id)), 4200);
  };

  const handlePrimary = () => {
    burst();
    onPrimaryClick?.();
  };

  const handleWish = () => {
    setWishes((w) => w + 1);
    burst(undefined, undefined, 30);
  };

  const toggleCandles = () => {
    setCandlesLit((v) => !v);
    if (!candlesLit) return;
    burst(undefined, undefined, 60); // blowing out = celebrate
  };

  const countdownItems = useMemo(
    () => [
      { label: "Days", value: timeLeft.days },
      { label: "Hours", value: timeLeft.hours },
      { label: "Mins", value: timeLeft.minutes },
      { label: "Secs", value: timeLeft.seconds },
    ],
    [timeLeft]
  );

  return (
    <section
      ref={sectionRef}
      className={styles.hero}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-label="Birthday celebration hero"
    >
      {/* ------------------------- Background layers ------------------------ */}
      <div className={styles.backdrop} aria-hidden="true">
        <span className={`${styles.blob} ${styles.blobOne}`} />
        <span className={`${styles.blob} ${styles.blobTwo}`} />
        <span className={`${styles.blob} ${styles.blobThree}`} />
      </div>

      <div className={styles.sparkles} aria-hidden="true">
        {SPARKLES.map((s, i) => (
          <StarIcon
            key={i}
            className={styles.sparkle}
            style={{
              top: `${s.top}%`,
              left: `${s.left}%`,
              fontSize: s.size,
              color: s.color,
              animationDelay: `${s.delay}s`,
            }}
          />
        ))}
      </div>

      {/* Bunting */}
      <div className={styles.bunting} aria-hidden="true">
        <svg className={styles.buntingString} viewBox="0 0 100 40" preserveAspectRatio="none">
          <path d="M0 0 Q50 40 100 0" fill="none" stroke="#c9a7b8" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
        </svg>
        {BUNTING.map((f, i) => (
          <span
            key={i}
            className={styles.flag}
            style={
              {
                left: `${f.left}%`,
                top: `${f.sag}px`,
                background: f.color,
                animationDelay: `${f.delay}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Balloons — click to pop! */}
      <div className={styles.balloons}>
        {BALLOONS.map((b) => {
          const popped = poppedIds.includes(b.id);
          return (
            <button
              key={b.id}
              type="button"
              tabIndex={-1}
              aria-label="Pop the balloon"
              className={`${styles.balloon} ${popped ? styles.popped : ""}`}
              onClick={(e) => popBalloon(e, b.id)}
              style={
                {
                  left: `${b.left}%`,
                  width: b.size,
                  height: b.size * 1.22,
                  animationDelay: `${b.delay}s`,
                  animationDuration: `${b.duration}s`,
                  "--c": b.color,
                } as React.CSSProperties
              }
            >
              <span className={styles.balloonBody} />
              <span className={styles.balloonString} />
              <span className={styles.popText}>POP!</span>
            </button>
          );
        })}
      </div>

      {/* Confetti particles */}
      <div className={styles.confettiLayer} aria-hidden="true">
        {particles.map((p) => (
          <span
            key={p.id}
            className={styles.confetti}
            style={
              {
                left: p.originX,
                top: p.originY,
                "--x": `${p.x}px`,
                "--y": `${p.y}px`,
                "--r": `${p.rotate}deg`,
                width: p.size,
                height: p.round ? p.size : p.size * 0.5,
                borderRadius: p.round ? "50%" : 2,
                background: p.color,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* ------------------------------ Content ----------------------------- */}
      <div className={styles.container}>
        {/* Left */}
        <div className={styles.content}>
          <span className={styles.badge}>
            <CelebrationIcon fontSize="small" />
            Birthday websites in minutes
          </span>

          <h1 className={styles.title}>
            Make Every Birthday
            <span className={styles.name}>
              Unforgettable
              <AutoAwesomeIcon className={styles.titleSpark} />
            </span>
          </h1>

          <p key={phraseIndex} className={styles.phrase} aria-live="polite">
            {PHRASES[phraseIndex]}
          </p>

          <p className={styles.subtitle}>
            Create a beautiful, personalized birthday website in minutes. Share photos,
            collect RSVPs, gather heartfelt wishes, manage gifts, and bring every guest
            together with one private link.
          </p>

          {/* CTAs */}
          <div className={styles.actions}>
            <button
              type="button"
              className={`${styles.btn} ${styles.btnPrimary}`}
              onClick={() => {
                handlePrimary();
                if (!onPrimaryClick) {
                  window.location.href = '/theme';
                }
              }}
            >
              <CardGiftcardIcon />
              Explore Themes
            </button>
            <button
              type="button"
              className={`${styles.btn} ${styles.btnGhost}`}
              onClick={() => {
                if (onSecondaryClick) {
                  onSecondaryClick();
                } else {
                  window.location.href = '/preview/panda-theme';
                }
              }}
            >
              <PhotoLibraryIcon />
              Watch Demo
            </button>
          </div>

          {/* Chips */}
          <ul className={styles.stats}>
            <li>
              <EmojiEventsIcon fontSize="small" />
              <span>Custom themes</span>
            </li>
            <li>
              <PhotoLibraryIcon fontSize="small" />
              <span>Photo galleries</span>
            </li>
            <li>
              <MusicNoteIcon fontSize="small" />
              <span>Music & countdown</span>
            </li>
            <li className={popCount > 0 ? styles.chipActive : ""}>
              <CelebrationIcon fontSize="small" />
              <span>{popCount > 0 ? `${popCount} demo interactions` : "RSVP & wishes"}</span>
            </li>
          </ul>
        </div>

        {/* Right — the cake */}
        <div className={styles.visual}>
          <span className={`${styles.floater} ${styles.f1}`} aria-hidden="true">
            <CardGiftcardIcon />
          </span>
          <span className={`${styles.floater} ${styles.f2}`} aria-hidden="true">
            <IcecreamIcon />
          </span>
          <span className={`${styles.floater} ${styles.f3}`} aria-hidden="true">
            <MusicNoteIcon />
          </span>
          <span className={`${styles.floater} ${styles.f4}`} aria-hidden="true">
            <BakeryDiningIcon />
          </span>
          <span className={`${styles.floater} ${styles.f5}`} aria-hidden="true">
            <FavoriteIcon />
          </span>

          <button
            type="button"
            className={styles.cakeButton}
            onClick={toggleCandles}
            aria-pressed={!candlesLit}
            aria-label={candlesLit ? "Blow out the candles" : "Light the candles"}
          >
            <div className={styles.cake}>
              {/* Candles */}
              <div className={styles.candles}>
                {[0, 1, 2].map((i) => (
                  <span key={i} className={styles.candle} style={{ "--i": i } as React.CSSProperties}>
                    <span className={`${styles.flame} ${candlesLit ? "" : styles.flameOut}`} />
                    {!candlesLit && <span className={styles.smoke} />}
                  </span>
                ))}
              </div>

              {/* Top tier */}
              <div className={`${styles.tier} ${styles.tier3}`}>
                <i className={styles.drips} />
                <StarIcon className={styles.tierIcon} />
              </div>

              {/* Middle tier */}
              <div className={`${styles.tier} ${styles.tier2}`}>
                <i className={styles.drips} />
                {SPRINKLES_2.map((s, i) => (
                  <b
                    key={i}
                    className={styles.sprinkle}
                    style={{ left: `${s.left}%`, top: `${s.top}%`, background: s.color, transform: `rotate(${s.rotate}deg)` }}
                  />
                ))}
                <span className={styles.hearts}>
                  <FavoriteIcon />
                  <FavoriteIcon />
                  <FavoriteIcon />
                </span>
              </div>

              {/* Bottom tier */}
              <div className={`${styles.tier} ${styles.tier1}`}>
                <i className={styles.drips} />
                {SPRINKLES_1.map((s, i) => (
                  <b
                    key={i}
                    className={styles.sprinkle}
                    style={{ left: `${s.left}%`, top: `${s.top}%`, background: s.color, transform: `rotate(${s.rotate}deg)` }}
                  />
                ))}
                <span className={styles.ageBadge}>
                  <small>turning</small>
                  {age}
                </span>
              </div>

              {/* Plate */}
              <div className={styles.plate} />
            </div>
          </button>

          <p className={styles.hint}>
            {candlesLit ? "Tap the cake to blow out the candles" : "Wish granted! Tap to relight"}
          </p>
        </div>
      </div>

      <a href="#memories" className={styles.scroll} aria-label="Scroll to content">
        <KeyboardArrowDownIcon />
      </a>
    </section>
  );
};

export default HeroSection;