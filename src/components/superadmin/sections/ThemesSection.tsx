'use client';

import React, { useState } from 'react';
import { Fredoka } from 'next/font/google';
import { Crown, Gift, PawPrint, ShoppingBag, Trophy } from 'lucide-react';
import styles from './ThemesSection.module.css';

const display = Fredoka({ subsets: ['latin'], variable: '--font-display' });

export function ThemesSection({
  totalPurchases,
  pandaCount,
  barbieCount,
}: {
  totalPurchases: number;
  pandaCount: number;
  barbieCount: number;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const otherCount = Math.max(0, totalPurchases - pandaCount - barbieCount);
  const total = Math.max(totalPurchases, pandaCount + barbieCount);

  const themes = [
    { key: 'panda', name: 'Panda Birthday Theme', count: pandaCount, Icon: PawPrint, tone: styles.teal },
    { key: 'barbie', name: 'Barbie & Royal Princess Theme', count: barbieCount, Icon: Crown, tone: styles.raspberry },
    ...(otherCount > 0
      ? [{ key: 'other', name: 'Other themes', count: otherCount, Icon: Gift, tone: styles.marigold }]
      : []),
  ];

  const share = (count: number) => (total ? (count / total) * 100 : 0);
  const active = themes.find((t) => t.key === selected);
  const top = Math.max(...themes.map((t) => t.count));
  const leaders = themes.filter((t) => t.key !== 'other' && t.count === top);
  const bestSeller = top === 0 ? 'No sales yet' : leaders.length === 1 ? leaders[0].name : leaders.length ? 'It’s a tie' : 'Other themes';

  const stats = [
    { label: 'Total theme purchases', value: totalPurchases, Icon: ShoppingBag, tone: styles.plum },
    { label: 'Panda theme sold', value: pandaCount, Icon: PawPrint, tone: styles.teal },
    { label: 'Barbie theme sold', value: barbieCount, Icon: Crown, tone: styles.raspberry },
    { label: 'Best seller', value: bestSeller, Icon: Trophy, tone: styles.marigold },
  ];

  let offset = 0;

  return (
    <div className={`${styles.stack} ${display.variable}`}>
      <div className={styles.statsGrid}>
        {stats.map(({ label, value, Icon, tone }) => (
          <div key={label} className={`${styles.statCard} ${tone}`}>
            <span className={styles.icon}>
              <Icon size={22} aria-hidden />
            </span>
            <p className={styles.statLabel}>{label}</p>
            <p className={typeof value === 'number' ? styles.statValue : styles.statName}>{value}</p>
          </div>
        ))}
      </div>

      <section className={styles.card}>
        <h2 className={styles.title}>Theme breakdown</h2>
        <div className={styles.breakdown}>
          <div className={styles.donutBox}>
            <svg viewBox="0 0 42 42" className={styles.donut} aria-hidden>
              <circle className={styles.ring} cx="21" cy="21" r="16" />
              {themes.map((t) => {
                const part = share(t.count);
                const start = offset;
                offset += part;
                if (!part) return null;
                return (
                  <circle
                    key={t.key}
                    className={`${styles.slice} ${t.tone} ${selected === t.key ? styles.sliceActive : ''}`}
                    cx="21"
                    cy="21"
                    r="16"
                    pathLength="100"
                    strokeDasharray={`${part} ${100 - part}`}
                    strokeDashoffset={-start}
                    onClick={() => setSelected(selected === t.key ? null : t.key)}
                  />
                );
              })}
            </svg>
            <div className={styles.center} aria-live="polite">
              <strong>{active ? active.count : totalPurchases}</strong>
              <span>{active ? `${Math.round(share(active.count))}% of sales` : 'total sold'}</span>
            </div>
          </div>

          <ul className={styles.list}>
            {themes.map(({ key, name, count, Icon, tone }) => (
              <li key={key}>
                <button
                  type="button"
                  className={`${styles.row} ${tone} ${selected === key ? styles.rowActive : ''}`}
                  aria-pressed={selected === key}
                  onClick={() => setSelected(selected === key ? null : key)}
                >
                  <span className={styles.icon}>
                    <Icon size={20} aria-hidden />
                  </span>
                  <span className={styles.name}>{name}</span>
                  <span className={styles.pill}>{count} sold</span>
                  <span className={styles.barLine}>
                    <svg width="100%" height="8" aria-hidden>
                      <rect className={styles.barBg} width="100%" height="8" rx="4" />
                      <rect className={styles.bar} width={`${share(count)}%`} height="8" rx="4" />
                    </svg>
                    <span>{Math.round(share(count))}%</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}