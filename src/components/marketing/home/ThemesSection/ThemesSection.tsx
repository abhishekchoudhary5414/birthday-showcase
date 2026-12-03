import React from 'react';
import Link from 'next/link';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import CelebrationIcon from '@mui/icons-material/Celebration';
import CakeIcon from '@mui/icons-material/Cake';
import CardGiftcardIcon from '@mui/icons-material/CardGiftcard';
import StarIcon from '@mui/icons-material/Star';
import { getAllThemeDefinitions } from '@/themes/registry';
import styles from './ThemesSection.module.css';

type CSSVars = React.CSSProperties & Record<`--${string}`, string | number>;

/** How many themes show before "Show more". Change this one number to resize the first view. */
const VISIBLE_COUNT = 4;

// Each card borrows one accent from global.css, in rotation.
const ACCENTS = [
  { c: 'var(--secondary)', on: 'var(--secondary-foreground)' },
  { c: 'var(--accent)', on: 'var(--primary)' },
  { c: 'var(--warning)', on: 'var(--primary)' },
  { c: 'var(--primary)', on: 'var(--primary-foreground)' },
];

const pad = (n: number) => String(n).padStart(2, '0');

export function ThemesSection() {
  const themes = getAllThemeDefinitions();
  if (themes.length === 0) return null;

  const extraCount = Math.max(0, themes.length - VISIBLE_COUNT);
  // data-count lets the CSS size and center the cards when there are fewer than 4 themes.
  const countAttr = Math.min(themes.length, VISIBLE_COUNT);

  return (
    <section id="themes" className={styles.section}>
      {/* ---------- decorative background ---------- */}
      <div className={styles.scene} aria-hidden="true">
        <span className={`${styles.blob} ${styles.blobA}`} />
        <span className={`${styles.blob} ${styles.blobB}`} />
        <span className={styles.dots} />

        <span className={`${styles.balloon} ${styles.balloonPink}`} />
        <span className={`${styles.balloon} ${styles.balloonYellow}`} />
        <span className={`${styles.balloon} ${styles.balloonBlue}`} />
        <span className={`${styles.balloon} ${styles.balloonPurple}`} />

        <span className={`${styles.floater} ${styles.floaterA}`}><CelebrationIcon fontSize="inherit" /></span>
        <span className={`${styles.floater} ${styles.floaterB}`}><CakeIcon fontSize="inherit" /></span>
        <span className={`${styles.floater} ${styles.floaterC}`}><CardGiftcardIcon fontSize="inherit" /></span>
        <span className={`${styles.sparkle} ${styles.sparkleA}`}><StarIcon fontSize="inherit" /></span>
        <span className={`${styles.sparkle} ${styles.sparkleB}`}><StarIcon fontSize="inherit" /></span>
        <span className={`${styles.sparkle} ${styles.sparkleC}`}><StarIcon fontSize="inherit" /></span>
      </div>

      <div className={styles.container}>
        <header className={styles.header}>
          <span className={styles.badge}>
            <AutoAwesomeIcon fontSize="small" />
            Birthday themes
          </span>
          <h2 className={styles.heading}>
            Find a theme that feels
            <span>perfectly theirs</span>
          </h2>
          <p className={styles.subtitle}>
            Preview every design, personalize the celebration, and create a birthday website everyone will remember.
          </p>
        </header>

        <div id="themes-grid" className={styles.grid} data-count={countAttr}>
          {themes.map((theme, index) => {
            const accent = ACCENTS[index % ACCENTS.length];
            const isExtra = index >= VISIBLE_COUNT;
            return (
              <article
                key={theme.id}
                className={`${styles.card} ${isExtra ? styles.extra : ''}`}
                style={{ '--c': accent.c, '--on': accent.on, '--i': index - VISIBLE_COUNT } as CSSVars}
              >
                <Link href={`/themes/${theme.slug}`} className={styles.imageLink} aria-label={`Preview ${theme.name} theme`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={theme.previewImage}
                    alt={theme.name}
                    className={styles.image}
                    loading={isExtra ? 'lazy' : 'eager'}
                    decoding="async"
                  />
                  <span className={styles.number}>{pad(index + 1)}</span>
                  <span className={styles.previewLabel}>
                    <VisibilityOutlinedIcon fontSize="small" /> Preview theme
                  </span>
                </Link>

                <div className={styles.cardBody}>
                  <div className={styles.titleRow}>
                    <h3 className={styles.themeName}>{theme.name}</h3>
                    <span className={styles.price}>${theme.priceUsd}</span>
                  </div>

                  <p className={styles.description}>{theme.description}</p>

                  <ul className={styles.features}>
                    {theme.features.slice(0, 3).map((feature) => (
                      <li key={feature}>
                        <CheckCircleIcon fontSize="small" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <div className={styles.actions}>
                    <Link href={`/preview/${theme.slug}`} className={`${styles.action} ${styles.actionGhost}`}>
                      <VisibilityOutlinedIcon fontSize="small" /> Demo
                    </Link>
                    <Link
                      href={`/checkout?theme=${encodeURIComponent(theme.name)}&slug=${encodeURIComponent(theme.slug)}&amount=${theme.priceInr}`}
                      className={`${styles.action} ${styles.actionPrimary}`}
                    >
                      <ShoppingBagOutlinedIcon fontSize="small" /> Choose theme
                      <ArrowForwardRoundedIcon fontSize="small" className={styles.arrow} />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className={styles.footer}>
          {extraCount > 0 && (
            <>
              {/* The checkbox drives "Show more" with CSS only, so this stays a server component. */}
              <input id="themes-more" type="checkbox" className={styles.toggle} aria-controls="themes-grid" />
              <label htmlFor="themes-more" className={styles.moreBtn}>
                <span className={styles.lblMore}>
                  Show {extraCount} more {extraCount === 1 ? 'theme' : 'themes'}
                </span>
                <span className={styles.lblLess}>Show fewer themes</span>
                <ExpandMoreRoundedIcon className={styles.moreIcon} />
              </label>
            </>
          )}
          <Link href="/theme" className={styles.viewAll}>
            View all birthday themes
            <ArrowForwardRoundedIcon fontSize="small" />
          </Link>
        </div>
      </div>
    </section>
  );
}