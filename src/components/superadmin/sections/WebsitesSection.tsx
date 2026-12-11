'use client';

import React, { useState } from 'react';
import { Fredoka } from 'next/font/google';
import { CircleCheck, Eye, Globe, PencilLine, Search, SearchX, User } from 'lucide-react';
import styles from './WebsitesSection.module.css';

const display = Fredoka({ subsets: ['latin'], variable: '--font-display' });

export interface WebsiteSummaryRow {
  id: string;
  title: string;
  userEmail: string;
  viewCount: number;
  status: string;
}

const num = (n: number) => n.toLocaleString('en-IN');
const nice = (s: string) => s.charAt(0) + s.slice(1).toLowerCase().replace(/_/g, ' ');

export function WebsitesSection({ websites }: { websites: WebsiteSummaryRow[] }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('ALL');
  const [sort, setSort] = useState('default');

  const totalViews = websites.reduce((sum, w) => sum + w.viewCount, 0);
  const published = websites.filter((w) => w.status === 'PUBLISHED').length;
  const statuses = Array.from(new Set(websites.map((w) => w.status)));
  const top = [...websites].sort((a, b) => b.viewCount - a.viewCount).slice(0, 5);
  const maxViews = Math.max(1, ...top.map((w) => w.viewCount));
  const publishedShare = websites.length ? (published / websites.length) * 100 : 0;

  const term = query.trim().toLowerCase();
  const visible = websites.filter(
    (w) =>
      (status === 'ALL' || w.status === status) &&
      `${w.title} ${w.userEmail}`.toLowerCase().includes(term),
  );
  if (sort === 'views') visible.sort((a, b) => b.viewCount - a.viewCount);
  if (sort === 'title') visible.sort((a, b) => a.title.localeCompare(b.title));

  const stats = [
    { label: 'Total websites', value: num(websites.length), Icon: Globe, tone: styles.plum },
    { label: 'Published', value: num(published), Icon: CircleCheck, tone: styles.teal },
    { label: 'Not published', value: num(websites.length - published), Icon: PencilLine, tone: styles.marigold },
    { label: 'Total views', value: num(totalViews), Icon: Eye, tone: styles.raspberry },
  ];

  return (
    <div className={`${styles.stack} ${display.variable}`}>
      <div className={styles.statsGrid}>
        {stats.map(({ label, value, Icon, tone }) => (
          <div key={label} className={`${styles.statCard} ${tone}`}>
            <span className={styles.icon}>
              <Icon size={22} aria-hidden />
            </span>
            <p className={styles.statLabel}>{label}</p>
            <p className={styles.statValue}>{value}</p>
          </div>
        ))}
      </div>

      {websites.length > 0 && (
        <div className={styles.charts}>
          <section className={styles.card}>
            <h2 className={styles.title}>Most viewed websites</h2>
            <ol className={styles.ranking}>
              {top.map((w) => (
                <li key={w.id}>
                  <div className={styles.rankRow}>
                    <span className={styles.ellipsis}>{w.title}</span>
                    <strong>{num(w.viewCount)}</strong>
                  </div>
                  <svg className={styles.track} width="100%" height="10" aria-hidden>
                    <rect className={styles.trackBg} width="100%" height="10" rx="5" />
                    <rect className={styles.bar} width={`${(w.viewCount / maxViews) * 100}%`} height="10" rx="5" />
                  </svg>
                </li>
              ))}
            </ol>
          </section>

          <section className={`${styles.card} ${styles.donutCard}`}>
            <h2 className={styles.title}>Published share</h2>
            <div className={styles.donutBox}>
              <svg viewBox="0 0 42 42" className={styles.donut} aria-hidden>
                <circle className={styles.ring} cx="21" cy="21" r="16" />
                <circle className={styles.slice} cx="21" cy="21" r="16" pathLength="100" strokeDasharray={`${publishedShare} ${100 - publishedShare}`} />
              </svg>
              <div className={styles.center}>
                <strong>{Math.round(publishedShare)}%</strong>
                <span>{published} of {websites.length}</span>
              </div>
            </div>
          </section>
        </div>
      )}

      <section className={styles.card}>
        <h2 className={styles.title}>
          Customer websites ({visible.length === websites.length ? websites.length : `${visible.length} of ${websites.length}`})
        </h2>

        <div className={styles.toolbar}>
          <label className={styles.search}>
            <Search size={18} aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title or email"
              aria-label="Search title or email"
            />
          </label>
          <select className={styles.select} value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort websites">
            <option value="default">Original order</option>
            <option value="views">Most viewed</option>
            <option value="title">Title A to Z</option>
          </select>
        </div>

        <div className={styles.filters}>
          {['ALL', ...statuses].map((s) => (
            <button
              key={s}
              type="button"
              className={`${styles.filter} ${status === s ? styles.filterActive : ''}`}
              aria-pressed={status === s}
              onClick={() => setStatus(s)}
            >
              {nice(s)}
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <div className={styles.empty}>
            <SearchX size={36} aria-hidden />
            <p>{websites.length ? 'No websites match. Change the search or filter.' : 'No customer websites yet.'}</p>
          </div>
        ) : (
          <ul className={styles.list}>
            {visible.map((w) => (
              <li key={w.id} className={styles.site}>
                <span className={`${styles.icon} ${styles.raspberry}`}>
                  <Globe size={20} aria-hidden />
                </span>
                <h3 className={styles.siteTitle}>{w.title}</h3>
                <p className={styles.meta}>
                  <User size={14} aria-hidden />
                  <span className={styles.ellipsis}>{w.userEmail}</span>
                </p>
                <div className={styles.siteFoot}>
                  <span className={styles.views}>
                    <Eye size={16} aria-hidden /> {num(w.viewCount)} views
                  </span>
                  <span className={`${styles.pill} ${w.status === 'PUBLISHED' ? styles.teal : styles.marigold}`}>
                    {nice(w.status)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}