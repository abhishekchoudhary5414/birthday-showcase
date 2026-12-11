'use client';

import React, { useState } from 'react';
import { Fredoka } from 'next/font/google';
import { Inbox, Mail, MailOpen, Phone, Search, SearchX } from 'lucide-react';
import { EnquiriesTableClient, type EnquiryRow } from '@/components/superadmin/EnquiriesTableClient';
import styles from './EnquiriesSection.module.css';

const display = Fredoka({ subsets: ['latin'], variable: '--font-display' });

// Put your EnquiryRow date field first if it has a different name
const DATE_FIELDS = ['createdAt', 'submittedAt', 'date'];

// Months are counted in Indian time
const monthFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: 'numeric',
});

function monthIndex(row: EnquiryRow) {
  const record = row as unknown as Record<string, unknown>;
  const value = DATE_FIELDS.map((key) => record[key]).find((v) => v != null);
  if (value == null) return null;
  const date = new Date(value as string);
  if (Number.isNaN(date.getTime())) return null;
  const parts = monthFormat.formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return get('year') * 12 + get('month') - 1;
}

const monthLabel = (index: number) =>
  new Date(Date.UTC(Math.floor(index / 12), index % 12, 1)).toLocaleDateString('en-IN', {
    month: 'short',
    year: '2-digit',
    timeZone: 'UTC',
  });

export function EnquiriesSection({
  enquiries,
  withEmailCount,
  withPhoneCount,
}: {
  enquiries: EnquiryRow[];
  withEmailCount: number;
  withPhoneCount: number;
}) {
  const [query, setQuery] = useState('');
  const total = enquiries.length;
  const percent = (n: number) => (total ? Math.round((n / total) * 100) : 0);

  const term = query.trim().toLowerCase();
  const filtered = term
    ? enquiries.filter((row) =>
      JSON.stringify(Object.values(row as object)).toLowerCase().includes(term),
    )
    : enquiries;

  // Last 6 months, ending at the newest enquiry
  const dated = enquiries.map(monthIndex).filter((m): m is number => m !== null);
  const latest = Math.max(...dated);
  const months = dated.length
    ? Array.from({ length: 6 }, (_, i) => {
      const month = latest - 5 + i;
      return { label: monthLabel(month), count: dated.filter((m) => m === month).length };
    })
    : [];
  const maxCount = Math.max(1, ...months.map((m) => m.count));

  const stats = [
    { label: 'Total enquiries', value: total, Icon: Inbox, tone: styles.plum },
    { label: 'With email', value: withEmailCount, Icon: Mail, tone: styles.teal },
    { label: 'With phone', value: withPhoneCount, Icon: Phone, tone: styles.raspberry },
  ];

  return (
    <div className={`${styles.stack} ${display.variable}`}>
      <div className={styles.statsGrid}>
        {stats.map(({ label, value, Icon, tone }) => (
          <div key={label} className={`${styles.statCard} ${tone}`}>
            <span className={styles.icon}>
              <Icon size={22} aria-hidden />
            </span>
            <div>
              <p className={styles.statLabel}>{label}</p>
              <p className={styles.statValue}>{value.toLocaleString('en-IN')}</p>
            </div>
          </div>
        ))}
      </div>

      {total > 0 && (
        <div className={`${styles.charts} ${months.length ? styles.chartsWide : ''}`}>
          {months.length > 0 && (
            <section className={styles.card}>
              <h2 className={styles.title}>Monthly enquiries</h2>
              <svg viewBox="0 0 360 210" className={styles.chart} role="img" aria-label="Enquiries for the last six months">
                {months.map((m, i) => {
                  const x = 30 + i * 60;
                  const height = (m.count / maxCount) * 150;
                  return (
                    <g key={m.label} className={styles.point}>
                      <title>{`${m.label}: ${m.count} enquiries`}</title>
                      <rect className={styles.bar} x={x - 18} y={180 - height} width="36" height={height} rx="6" />
                      <text className={styles.value} x={x} y={173 - height}>{m.count}</text>
                      <text className={styles.axis} x={x} y="202">{m.label}</text>
                    </g>
                  );
                })}
              </svg>
            </section>
          )}

          <section className={styles.card}>
            <h2 className={styles.title}>Contact details received</h2>
            <div className={styles.donuts}>
              {[
                { label: 'Email', count: withEmailCount, tone: styles.teal },
                { label: 'Phone', count: withPhoneCount, tone: styles.raspberry },
              ].map(({ label, count, tone }) => (
                <figure key={label} className={`${styles.donutBox} ${tone}`}>
                  <svg viewBox="0 0 42 42" className={styles.donut} aria-hidden>
                    <circle className={styles.ring} cx="21" cy="21" r="16" />
                    <circle className={styles.slice} cx="21" cy="21" r="16" pathLength="100" strokeDasharray={`${percent(count)} ${100 - percent(count)}`} />
                    <text className={styles.percent} x="21" y="21" transform="rotate(90 21 21)">{percent(count)}%</text>
                  </svg>
                  <figcaption>
                    <strong>{label}</strong>
                    {count} of {total}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        </div>
      )}

      <section className={styles.card}>
        <div className={styles.tableHead}>
          <h2 className={styles.title}>
            Enquiries and contact leads ({term ? `${filtered.length} of ${total}` : total})
          </h2>
          {total > 0 && (
            <label className={styles.search}>
              <Search size={18} aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search enquiries"
                aria-label="Search enquiries"
              />
            </label>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className={styles.empty}>
            {total ? <SearchX size={36} aria-hidden /> : <MailOpen size={36} aria-hidden />}
            <p>{total ? 'No enquiries match. Try a different search.' : 'No enquiries yet.'}</p>
          </div>
        ) : (
          <div className={styles.tableScroll}>
            <EnquiriesTableClient enquiries={filtered} />
          </div>
        )}
      </section>
    </div>
  );
}