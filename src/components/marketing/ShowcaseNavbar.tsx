'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import styles from './ShowcaseNavbar.module.css';

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Themes', href: '/theme' },
  { label: 'Features', href: '/#features' },
  { label: 'How It Works', href: '/#how-it-works' },
  { label: 'FAQ', href: '/#faq' },
  { label: 'Blog', href: '/blog' },
];

export function ShowcaseNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <header className={styles.header}>
        <div className={styles.inner}>
          <Link href="/" className={styles.brandLink}>
            <img src="/logo/logo.png" alt="Grace Birthday" className={styles.brandLogo} />
            <p className={styles.brandTitle}>Grace Birthday</p>
          </Link>

          <nav className={styles.navLinks}>
            {NAV_LINKS.map((item) => (
              <Link key={item.href} href={item.href} className={styles.navLink}>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className={styles.actions}>
            <Link href="/theme" className={styles.templatesLink}>
              View Templates
            </Link>
            <Link href="/admin/login" className={styles.ctaBtn}>
              Admin Login
              <ArrowForwardRoundedIcon fontSize="small" />
            </Link>
          </div>

          <button
            type="button"
            className={styles.menuBtn}
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <MenuRoundedIcon />
          </button>
        </div>
      </header>

      <div className={styles.spacer} />

      {mobileOpen && (
        <div className={styles.drawerOverlay} onClick={() => setMobileOpen(false)}>
          <div className={styles.drawerPanel} onClick={(e) => e.stopPropagation()}>
            <div className={styles.drawerHeader}>
              <Link href="/" className={styles.brandLink} onClick={() => setMobileOpen(false)}>
                <img src="/logo/logo.png" alt="Grace Birthday" className={styles.brandLogo} />
                <p className={styles.brandTitle}>Grace Birthday</p>
              </Link>
              <button
                type="button"
                className={styles.drawerCloseBtn}
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
              >
                <CloseRoundedIcon fontSize="small" />
              </button>
            </div>

            <nav className={styles.drawerNav}>
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={styles.drawerLink}
                  onClick={() => setMobileOpen(false)}
                >
                  <span>{item.label}</span>
                  <ArrowForwardRoundedIcon fontSize="small" />
                </Link>
              ))}
            </nav>

            <div className={styles.drawerFooter}>
              <Link
                href="/theme"
                className={styles.drawerTemplatesBtn}
                onClick={() => setMobileOpen(false)}
              >
                View Templates
              </Link>
              <Link
                href="/admin/login"
                className={styles.drawerCtaBtn}
                onClick={() => setMobileOpen(false)}
              >
                Admin Login
                <ArrowForwardRoundedIcon fontSize="small" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
