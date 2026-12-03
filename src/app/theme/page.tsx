import React from 'react';
import Link from 'next/link';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import { ShowcaseNavbar } from '@/components/marketing/ShowcaseNavbar';
import { FooterSection } from '@/components/marketing/home/FooterSection/FooterSection';
import { getAllThemeDefinitions } from '@/themes/registry';
import styles from './theme.module.css';

export default function ThemesPage() {
  const themes = getAllThemeDefinitions();

  return (
    <div className={styles.page}>
      <ShowcaseNavbar />

      <section className={styles.section}>
        <div className={styles.container}>
          <div className={styles.header}>
            <span className={styles.badge}>
              <AutoAwesomeIcon fontSize="small" /> Curated Birthday Themes
            </span>
            <h1 className={styles.title}>
              Choose a <span className={styles.titleAccent}>magical theme</span>
            </h1>
            <p className={styles.subtitle}>
              Explore our interactive birthday website themes. Preview every animation, game, and celebration feature before publishing.
            </p>
          </div>

          <div className={styles.grid}>
            {themes.map((theme) => (
              <article key={theme.slug} className={styles.card}>
                <div className={styles.mediaWrap}>
                  <img src={theme.previewImage} alt={theme.name} className={styles.media} />
                  <span className={styles.priceBadge}>
                    ₹{Math.round((theme.priceInr || 99900) / 100)}
                  </span>
                </div>

                <div className={styles.body}>
                  <h2 className={styles.cardTitle}>{theme.name}</h2>
                  <p className={styles.cardDesc}>{theme.tagline}</p>

                  <ul className={styles.highlights}>
                    {(theme.features || []).slice(0, 4).map((item) => (
                      <li key={item} className={styles.highlightItem}>
                        <CheckCircleIcon fontSize="small" className={styles.checkIcon} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className={styles.actions}>
                    <Link href={`/preview/${theme.slug}`} className={styles.previewBtn}>
                      <VisibilityOutlinedIcon fontSize="small" />
                      Preview
                    </Link>
                    <Link href="/checkout" className={styles.buyBtn}>
                      <ShoppingBagOutlinedIcon fontSize="small" />
                      Get Theme
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <FooterSection />
    </div>
  );
}
