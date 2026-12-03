import React from 'react';
import Link from 'next/link';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { getAllThemeDefinitions } from '@/themes/registry';
import styles from './ThemesSection.module.css';

export function ThemesSection() {
  const themes = getAllThemeDefinitions();

  return (
    <section id="themes" className={styles.section}>
      <div className={styles.balloonField} aria-hidden="true">
        <span className={`${styles.balloon} ${styles.balloonPink}`} />
        <span className={`${styles.balloon} ${styles.balloonYellow}`} />
        <span className={`${styles.balloon} ${styles.balloonBlue}`} />
        <span className={`${styles.balloon} ${styles.balloonPurple}`} />
      </div>

      <div className={styles.container}>
        <header className={styles.header}>
          <span className={styles.badge}>
            <AutoAwesomeIcon />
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

        <div className={styles.grid}>
          {themes.map((theme, index) => (
            <article className={styles.card} key={theme.id}>
              <Link href={`/themes/${theme.slug}`} className={styles.imageLink}>
                <img src={theme.previewImage} alt={theme.name} className={styles.image} />
                <span className={styles.previewLabel}>
                  <VisibilityOutlinedIcon /> Preview theme
                </span>
              </Link>

              <div className={styles.cardBody}>
                <div className={styles.cardHeading}>
                  <div>
                    <span className={styles.themeNumber}>Theme 0{index + 1}</span>
                    <h3>{theme.name}</h3>
                  </div>
                  <span className={styles.price}>${theme.priceUsd}</span>
                </div>

                <p className={styles.description}>{theme.description}</p>

                <ul className={styles.features}>
                  {theme.features.slice(0, 4).map((feature) => (
                    <li key={feature}>
                      <CheckCircleIcon />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <div className={styles.actions}>
                  <Link href={`/preview/${theme.slug}`} className={`${styles.action} ${styles.actionGhost}`}>
                    <VisibilityOutlinedIcon /> Live demo
                  </Link>
                  <Link href={`/checkout?theme=${theme.slug}`} className={`${styles.action} ${styles.actionPrimary}`}>
                    <ShoppingBagOutlinedIcon /> Choose theme
                    <ArrowForwardRoundedIcon className={styles.arrow} />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        <Link href="/theme" className={styles.viewAll}>
          View all birthday themes
          <ArrowForwardRoundedIcon />
        </Link>
      </div>
    </section>
  );
}
