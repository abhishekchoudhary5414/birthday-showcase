'use client';

import React, { useEffect, useState } from 'react';
import { Fredoka } from 'next/font/google';
import {
  ArrowLeftRight,
  Cake,
  Globe,
  LogOut,
  Mail,
  Menu,
  Palette,
  PanelLeft,
  PartyPopper,
  Receipt,
  X,
  type LucideIcon,
} from 'lucide-react';
import styles from './SuperAdminSidebar.module.css';

const display = Fredoka({ subsets: ['latin'], variable: '--font-display' });

export type SectionKey = 'purchases' | 'transactions' | 'themes' | 'websites' | 'enquiries';

const NAV_ITEMS: { key: SectionKey; label: string; Icon: LucideIcon }[] = [
  { key: 'purchases', label: 'All Purchases', Icon: Receipt },
  { key: 'transactions', label: 'Transactions & Refunds', Icon: ArrowLeftRight },
  { key: 'themes', label: 'Theme Breakdown', Icon: Palette },
  { key: 'websites', label: 'Customer Websites', Icon: Globe },
  { key: 'enquiries', label: 'Enquiries & Leads', Icon: Mail },
];

export function SuperAdminSidebar({
  userEmail,
  activeSection,
  onSelect,
}: {
  userEmail: string;
  activeSection: SectionKey;
  onSelect: (key: SectionKey) => void;
}) {
  const [open, setOpen] = useState(false); // mobile drawer
  const [rail, setRail] = useState<'auto' | 'collapsed' | 'expanded'>('auto');

  const activeIndex = NAV_ITEMS.findIndex((item) => item.key === activeSection);
  const activeLabel = NAV_ITEMS[activeIndex]?.label;

  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia('(min-width: 768px)');
    const close = () => setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    desktop.addEventListener('change', close);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', close);
    };
  }, [open]);

  const toggleRail = () => {
    // "auto" means collapsed on tablets and expanded on larger screens
    const isCollapsed =
      rail === 'collapsed' ||
      (rail === 'auto' && window.matchMedia('(max-width: 1099px)').matches);
    setRail(isCollapsed ? 'expanded' : 'collapsed');
  };

  return (
    <div className={`${styles.root} ${display.variable}`} data-rail={rail}>
      <header className={styles.topbar}>
        <button
          type="button"
          className={styles.iconBtn}
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          aria-expanded={open}
        >
          <Menu size={22} />
        </button>
        <span className={styles.topTitle}>{activeLabel}</span>
        <Cake size={22} className={styles.topCake} aria-hidden />
      </header>

      <div
        className={`${styles.backdrop} ${open ? styles.backdropOpen : ''}`}
        onClick={() => setOpen(false)}
        aria-hidden
      />

      <aside className={`${styles.sidebar} ${open ? styles.sidebarOpen : ''}`}>
        <div className={styles.header}>
          <div className={styles.logo}>
            <Cake size={22} aria-hidden />
          </div>
          <div className={styles.brand}>
            <p className={styles.title}>Super Admin</p>
            <p className={styles.subtitle}>Birthday Showcase</p>
          </div>
          <button
            type="button"
            className={`${styles.iconBtn} ${styles.closeBtn}`}
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
          <button
            type="button"
            className={`${styles.iconBtn} ${styles.railBtn}`}
            onClick={toggleRail}
            aria-label="Expand or collapse sidebar"
            title="Expand or collapse sidebar"
          >
            <PanelLeft size={20} />
          </button>
        </div>

        <nav className={styles.nav} aria-label="Admin sections">
          {activeIndex >= 0 && (
            <span
              className={styles.highlight}
              style={{ '--index': activeIndex } as React.CSSProperties}
              aria-hidden
            />
          )}
          {NAV_ITEMS.map(({ key, label, Icon }) => {
            const isActive = activeSection === key;
            return (
              <button
                key={key}
                type="button"
                className={`${styles.navBtn} ${isActive ? styles.navBtnActive : ''}`}
                aria-current={isActive ? 'page' : undefined}
                aria-label={label}
                title={label}
                onClick={() => {
                  onSelect(key);
                  setOpen(false);
                }}
              >
                <Icon size={20} className={styles.navIcon} aria-hidden />
                <span className={styles.label}>{label}</span>
                {isActive && <PartyPopper size={18} className={styles.popper} aria-hidden />}
              </button>
            );
          })}
        </nav>

        <div className={styles.footer}>
          <div className={styles.user} title={userEmail}>
            <span className={styles.userInitial}>{userEmail.charAt(0).toUpperCase()}</span>
            <span className={styles.email}>{userEmail}</span>
          </div>
          <form action="/api/auth/logout" method="POST">
            <button type="submit" className={styles.logoutBtn} aria-label="Sign out" title="Sign out">
              <LogOut size={18} aria-hidden />
              <span className={styles.label}>Sign Out</span>
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
}