'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { ShowcaseNavbar } from '@/components/marketing/ShowcaseNavbar';
import { FooterSection } from '@/components/marketing/home/FooterSection/FooterSection';
import { getAllThemeDefinitions } from '@/themes/registry';
import { MarketingBreadcrumb } from '@/components/marketing/MarketingBreadcrumb';
import styles from './theme.module.css';

export default function ThemesPage() {
  const [query, setQuery] = useState('');
  const themes = getAllThemeDefinitions();

  const filteredThemes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return themes;
    return themes.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.features.some((f) => f.toLowerCase().includes(q))
    );
  }, [query, themes]);

  return (
    <div className={styles.page}>
      <ShowcaseNavbar />


      <section className={styles.section}>
        <MarketingBreadcrumb
          items={[{ label: 'Home', href: '/' }, { label: 'Birthday Themes' }]}
          backHref="/"
          backLabel="Back to Home"
        />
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

            <div className={styles.searchWrap}>
              <SearchRoundedIcon fontSize="small" className={styles.searchIcon} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search themes by name or feature..."
                className={styles.searchInput}
                aria-label="Search themes"
              />
            </div>
          </div>

          {filteredThemes.length === 0 ? (
            <div className={styles.emptyState}>
              No themes matched &ldquo;{query}&rdquo;. Try another keyword.
            </div>
          ) : (
            <div className={styles.grid}>
              {filteredThemes.map((theme) => (
                <article key={theme.slug} className={styles.card}>
                  <div className={styles.mediaWrap}>
                    <img src={theme.previewImage} alt={theme.name} className={styles.media} />
                    <span className={styles.priceBadge}>
                      ${theme.priceUsd} / ₹{theme.priceInr.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className={styles.body}>
                    <h2 className={styles.cardTitle}>{theme.name}</h2>
                    <p className={styles.cardDesc}>{theme.description}</p>

                    <ul className={styles.highlights}>
                      {theme.features.slice(0, 4).map((item) => (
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
                      <Link
                        href={`/themes/${theme.slug}`}
                        className={styles.buyBtn}
                      >
                        <ShoppingBagOutlinedIcon fontSize="small" />
                        Choose Theme
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <FooterSection />
    </div>
  );
}
