import React from 'react';
import { EnquiriesTableClient, type EnquiryRow } from '@/components/superadmin/EnquiriesTableClient';
import styles from './EnquiriesSection.module.css';

export function EnquiriesSection({
  enquiries,
  withEmailCount,
  withPhoneCount,
}: {
  enquiries: EnquiryRow[];
  withEmailCount: number;
  withPhoneCount: number;
}) {
  const enquiryStats = [
    { label: 'Total Enquiries', value: enquiries.length, color: '#4f46e5' },
    { label: 'With Email', value: withEmailCount, color: '#059669' },
    { label: 'With Phone', value: withPhoneCount, color: '#0284c7' },
  ];

  return (
    <div className={styles.stack}>
      <div className={styles.statsGrid}>
        {enquiryStats.map((s) => (
          <div key={s.label} className={styles.statCard}>
            <p className={styles.statLabel}>{s.label}</p>
            <p className={styles.statValue} style={{ color: s.color }}>
              {s.value}
            </p>
          </div>
        ))}
      </div>

      <div className={styles.card}>
        <h2 className={styles.title}>Enquiries &amp; Contact Leads ({enquiries.length})</h2>
        <EnquiriesTableClient enquiries={enquiries} />
      </div>
    </div>
  );
}
