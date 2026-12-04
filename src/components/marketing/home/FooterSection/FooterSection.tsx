import React from 'react';
import Link from 'next/link';
import CakeRoundedIcon from '@mui/icons-material/CakeRounded';
import CelebrationRoundedIcon from '@mui/icons-material/CelebrationRounded';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import KeyboardArrowUpRoundedIcon from '@mui/icons-material/KeyboardArrowUpRounded';
import styles from './FooterSection.module.css';

const EXPLORE_LINKS = [
  { label: 'Themes', href: '/#themes' },
  { label: 'Features', href: '/#features' },
  { label: 'How it works', href: '/#how-it-works' },
];

const SUPPORT_LINKS = [
  { label: 'FAQ', href: '/#faq' },
  { label: 'Live demo', href: '/preview/panda-theme' },
  { label: 'Admin login', href: '/admin/login' },
];

export function FooterSection() {
  return (
    <footer className={styles.footer}>
      <span className={`${styles.ring} ${styles.ringOne}`} aria-hidden="true" />
      <span className={`${styles.ring} ${styles.ringTwo}`} aria-hidden="true" />
      <StarRoundedIcon className={`${styles.float} ${styles.floatStar}`} aria-hidden="true" />
      <FavoriteRoundedIcon className={`${styles.float} ${styles.floatHeart}`} aria-hidden="true" />
      <AutoAwesomeRoundedIcon className={`${styles.float} ${styles.floatSpark}`} aria-hidden="true" />

      <div className={styles.container}>
        <div className={styles.grid}>
          {/* ───────── Brand ───────── */}
          <div className={styles.brand}>
            <Link href="/" className={styles.brandRow} aria-label="BirthdayShowcase home">
              <span className={styles.brandBadge} aria-hidden="true"><CakeRoundedIcon /></span>
              <span className={styles.brandName}>BirthdayShowcase</span>
            </Link>

            <p className={styles.about}>
              Create a beautiful birthday website with treasured photos, heartfelt wishes, RSVP
              updates, a gift wish list, countdown, music, and interactive moments—all personalized
              for the person you love.
            </p>

            <Link href="/#themes" className={styles.cta}>
              <CelebrationRoundedIcon aria-hidden="true" />
              Find a birthday theme
              <ArrowForwardRoundedIcon className={styles.ctaArrow} aria-hidden="true" />
            </Link>
          </div>

          {/* ───────── Explore ───────── */}
          <nav className={styles.column} aria-label="Explore">
            <h2 className={styles.columnTitle}>Explore</h2>
            <ul className={styles.linkList}>
              {EXPLORE_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={styles.link}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* ───────── Support ───────── */}
          <nav className={styles.column} aria-label="Support">
            <h2 className={styles.columnTitle}>Support</h2>
            <ul className={styles.linkList}>
              {SUPPORT_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={styles.link}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* ───────── Bottom bar ───────── */}
        <div className={styles.bottomBar}>
          <p className={styles.copy}>© {new Date().getFullYear()} BirthdayShowcase. All rights reserved.</p>

          <p className={styles.made}>
            Made for families, birthdays &amp; unforgettable moments •{' '}
            <Link href="/blog" className={styles.blogLink}>Read our Blog</Link>
          </p>

          <a href="#top" className={styles.toTop} aria-label="Back to top">
            <KeyboardArrowUpRoundedIcon />
          </a>
        </div>
      </div>
    </footer>
  );
}