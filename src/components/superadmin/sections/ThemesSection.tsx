import React from 'react';
import styles from './ThemesSection.module.css';

export function ThemesSection({
  totalPurchases,
  pandaCount,
  barbieCount,
}: {
  totalPurchases: number;
  pandaCount: number;
  barbieCount: number;
}) {
  const themeStats = [
    { label: 'Total Theme Purchases', value: totalPurchases, color: '#4f46e5' },
    { label: 'Panda Theme Sold', value: pandaCount, color: '#2e7d32' },
    { label: 'Barbie Theme Sold', value: barbieCount, color: '#d81b60' },
  ];

  const rows = [
    { label: '🐼 Panda Birthday Theme', count: pandaCount, color: '#2e7d32', bg: '#f3f8f2' },
    { label: '👑 Barbie & Royal Princess Theme', count: barbieCount, color: '#d81b60', bg: '#fff5f8' },
  ];

  return (
    <div className={styles.stack}>
      <div className={styles.statsGrid}>
        {themeStats.map((s) => (
          <div key={s.label} className={styles.statCard}>
            <p className={styles.statLabel}>{s.label}</p>
            <p className={styles.statValue} style={{ color: s.color }}>
              {s.value}
            </p>
          </div>
        ))}
      </div>

      <div className={styles.card}>
        <h2 className={styles.title}>Theme Breakdown</h2>
        <div className={styles.list}>
          {rows.map((t) => (
            <div key={t.label} className={styles.row} style={{ backgroundColor: t.bg }}>
              <p className={styles.rowLabel} style={{ color: t.color }}>
                {t.label}
              </p>
              <span className={styles.pill} style={{ color: t.color }}>
                {t.count} sold
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
