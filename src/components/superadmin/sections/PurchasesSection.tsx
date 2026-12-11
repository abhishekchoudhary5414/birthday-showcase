'use client';

import React, { useState } from 'react';
import { Fredoka } from 'next/font/google';
import {
  Cake,
  Gift,
  Globe,
  IndianRupee,
  PartyPopper,
  Receipt,
  Search,
  SearchX,
  Users,
  X,
} from 'lucide-react';
import { PurchasesTableClient, type PurchaseRow } from '@/components/superadmin/PurchasesTableClient';
import { PurchaseCharts } from './PurchaseCharts';
import styles from './PurchasesSection.module.css';

const display = Fredoka({ subsets: ['latin'], variable: '--font-display' });

export function PurchasesSection({
  purchases,
  totalInr,
  totalCustomers,
  totalWebsites,
}: {
  purchases: PurchaseRow[];
  totalInr: number;
  totalCustomers: number;
  totalWebsites: number;
}) {
  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();

  // Matches the text against every value in a row
  const filtered = term
    ? purchases.filter((row) =>
      JSON.stringify(Object.values(row as object)).toLowerCase().includes(term),
    )
    : purchases;

  const stats = [
    { label: 'Total purchases', value: purchases.length.toLocaleString('en-IN'), Icon: Receipt, tone: styles.raspberry },
    { label: 'Total revenue (INR)', value: `₹${totalInr.toLocaleString('en-IN')}`, Icon: IndianRupee, tone: styles.teal },
    { label: 'Total customers', value: totalCustomers.toLocaleString('en-IN'), Icon: Users, tone: styles.plum },
    { label: 'Total websites', value: totalWebsites.toLocaleString('en-IN'), Icon: Globe, tone: styles.marigold },
  ];

  return (
    <div className={`${styles.stack} ${display.variable}`}>
      <header className={styles.hero}>
        <div>
          <h1 className={styles.heroTitle}>All purchase details</h1>
          <p className={styles.heroSubtitle}>
            Track all theme purchases, customer websites and payment statuses.
          </p>
        </div>
        <div className={styles.heroArt} aria-hidden>
          <PartyPopper className={styles.popper} />
          <Cake className={styles.cake} />
          <Gift className={styles.gift} />
        </div>
      </header>

      <div className={styles.statsGrid}>
        {stats.map(({ label, value, Icon, tone }) => (
          <div key={label} className={`${styles.statCard} ${tone}`}>
            <div className={styles.statIcon}>
              <Icon size={22} aria-hidden />
            </div>
            <div className={styles.statText}>
              <p className={styles.statLabel}>{label}</p>
              <p className={styles.statValue}>{value}</p>
            </div>
          </div>
        ))}
      </div>

      {purchases.length > 0 && <PurchaseCharts purchases={purchases} />}

      <section className={styles.tableCard}>
        <div className={styles.tableHead}>
          <h2 className={styles.tableTitle}>
            Purchase history
            <span className={styles.count} role="status">
              {term ? `${filtered.length} of ${purchases.length}` : purchases.length}
            </span>
          </h2>

          {purchases.length > 0 && (
            <div className={styles.search}>
              <Search size={18} aria-hidden />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search purchases"
                aria-label="Search purchases"
              />
              {query && (
                <button type="button" onClick={() => setQuery('')} aria-label="Clear search">
                  <X size={16} />
                </button>
              )}
            </div>
          )}
        </div>

        {purchases.length === 0 ? (
          <div className={styles.empty}>
            <Gift size={36} aria-hidden />
            <p>No theme purchases recorded yet.</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className={styles.empty}>
            <SearchX size={36} aria-hidden />
            <p>No purchases match “{query}”. Try a different search.</p>
          </div>
        ) : (
          <div className={styles.tableScroll}>
            <PurchasesTableClient purchases={filtered} />
          </div>
        )}
      </section>
    </div>
  );
}