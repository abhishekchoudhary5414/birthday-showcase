import React from 'react';
import styles from './WebsitesSection.module.css';

export interface WebsiteSummaryRow {
  id: string;
  title: string;
  userEmail: string;
  viewCount: number;
  status: string;
}

export function WebsitesSection({ websites }: { websites: WebsiteSummaryRow[] }) {
  return (
    <div className={styles.card}>
      <h2 className={styles.title}>Customer Websites ({websites.length})</h2>
      <div className={styles.list}>
        {websites.map((w) => (
          <div key={w.id} className={styles.row}>
            <div className={styles.meta}>
              <p className={styles.siteTitle}>{w.title}</p>
              <p className={styles.siteSub}>
                {w.userEmail} • {w.viewCount} views
              </p>
            </div>
            <span
              className={`${styles.statusPill} ${
                w.status === 'PUBLISHED' ? styles.statusPublished : ''
              }`}
            >
              {w.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
