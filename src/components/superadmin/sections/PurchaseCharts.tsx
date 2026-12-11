import React from 'react';
import type { PurchaseRow } from '@/components/superadmin/PurchasesTableClient';
import styles from './PurchaseCharts.module.css';

// Field names tried in order. Put your own PurchaseRow keys first if they differ.
const FIELDS = {
  date: ['createdAt', 'purchasedAt', 'purchaseDate', 'date'],
  amount: ['amountInr', 'amountPaise', 'amount', 'totalAmount', 'price'],
  theme: ['themeName', 'theme', 'themeTitle', 'themeSlug'],
  status: ['paymentStatus', 'status'],
};

// Rows with these statuses are left out of revenue
const NOT_PAID = /fail|refund|pending|cancel|unpaid|created/i;

type Row = Record<string, unknown>;

const findKey = (rows: Row[], names: string[]) =>
  names.find((name) => rows.some((row) => row[name] != null));

const text = (value: unknown) => {
  if (value && typeof value === 'object') {
    const item = value as { name?: string; title?: string };
    return item.name ?? item.title ?? 'Unknown';
  }
  return value == null || value === '' ? 'Unknown' : String(value);
};

const rupees = (n: number) => `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
const short = (n: number) =>
  n.toLocaleString('en-IN', { notation: 'compact', maximumFractionDigits: 1 });

// Months are counted in Indian time, on both server and browser
const monthFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: 'numeric',
});

function monthIndex(value: unknown) {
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

export function PurchaseCharts({ purchases }: { purchases: PurchaseRow[] }) {
  const rows = purchases as unknown as Row[];
  const dateKey = findKey(rows, FIELDS.date);
  const amountKey = findKey(rows, FIELDS.amount);
  const themeKey = findKey(rows, FIELDS.theme);
  const statusKey = findKey(rows, FIELDS.status);

  const revenueOf = (row: Row) => {
    if (!amountKey || (statusKey && NOT_PAID.test(text(row[statusKey])))) return 0;
    const amount = Number(row[amountKey]) || 0;
    return amountKey === 'amountPaise' ? amount / 100 : amount;
  };

  // Last 6 months, ending at the newest purchase
  const dated = rows.flatMap((row) => {
    const month = dateKey ? monthIndex(row[dateKey]) : null;
    return month === null ? [] : [{ row, month }];
  });
  const latest = Math.max(...dated.map((d) => d.month));
  const months = dated.length
    ? Array.from({ length: 6 }, (_, i) => {
        const month = latest - 5 + i;
        const inMonth = dated.filter((d) => d.month === month);
        return {
          label: monthLabel(month),
          count: inMonth.length,
          revenue: inMonth.reduce((sum, d) => sum + revenueOf(d.row), 0),
        };
      })
    : [];

  const group = (key: string, valueOf: (row: Row) => number) => {
    const totals = new Map<string, number>();
    rows.forEach((row) => {
      const name = text(row[key]);
      totals.set(name, (totals.get(name) ?? 0) + valueOf(row));
    });
    return Array.from(totals).sort((a, b) => b[1] - a[1]);
  };

  const themes = themeKey ? group(themeKey, amountKey ? revenueOf : () => 1) : [];
  const topTheme = themes[0]?.[1] || 1;
  const statuses = statusKey ? group(statusKey, () => 1) : [];

  const maxRevenue = Math.max(1, ...months.map((m) => m.revenue));
  const maxCount = Math.max(1, ...months.map((m) => m.count));
  const x = (i: number) => 30 + i * 60;
  const y = (value: number, max: number) => 180 - (value / max) * 150;

  let offset = 0;

  return (
    <div className={styles.grid}>
      <section className={styles.card}>
        <h2 className={styles.title}>Monthly revenue</h2>
        {months.length && amountKey ? (
          <svg viewBox="0 0 360 210" className={styles.chart} role="img" aria-label="Revenue for the last six months">
            {months.map((m, i) => (
              <g key={m.label} className={styles.point}>
                <title>{`${m.label}: ${rupees(m.revenue)}`}</title>
                <rect className={styles.bar} x={x(i) - 18} y={y(m.revenue, maxRevenue)} width="36" height={180 - y(m.revenue, maxRevenue)} rx="6" />
                <text className={styles.value} x={x(i)} y={y(m.revenue, maxRevenue) - 7}>₹{short(m.revenue)}</text>
                <text className={styles.axis} x={x(i)} y="202">{m.label}</text>
              </g>
            ))}
          </svg>
        ) : (
          <p className={styles.missing}>No date or amount field found in the purchase data.</p>
        )}
      </section>

      <section className={styles.card}>
        <h2 className={styles.title}>Monthly purchases</h2>
        {months.length ? (
          <svg viewBox="0 0 360 210" className={styles.chart} role="img" aria-label="Purchases for the last six months">
            <polyline className={styles.line} points={months.map((m, i) => `${x(i)},${y(m.count, maxCount)}`).join(' ')} />
            {months.map((m, i) => (
              <g key={m.label} className={styles.point}>
                <title>{`${m.label}: ${m.count} purchases`}</title>
                <circle className={styles.dot} cx={x(i)} cy={y(m.count, maxCount)} r="6" />
                <text className={styles.value} x={x(i)} y={y(m.count, maxCount) - 12}>{m.count}</text>
                <text className={styles.axis} x={x(i)} y="202">{m.label}</text>
              </g>
            ))}
          </svg>
        ) : (
          <p className={styles.missing}>No date field found in the purchase data.</p>
        )}
      </section>

      <section className={styles.card}>
        <h2 className={styles.title}>{amountKey ? 'Revenue by theme' : 'Purchases by theme'}</h2>
        {themes.length ? (
          <ul className={styles.list}>
            {themes.map(([name, total]) => (
              <li key={name}>
                <div className={styles.row}>
                  <span>{name}</span>
                  <strong>{amountKey ? rupees(total) : total}</strong>
                </div>
                <svg className={styles.track} width="100%" height="10" aria-hidden>
                  <rect className={styles.trackBg} width="100%" height="10" rx="5" />
                  <rect className={styles.bar} width={`${(total / topTheme) * 100}%`} height="10" rx="5" />
                </svg>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.missing}>No theme field found in the purchase data.</p>
        )}
      </section>

      <section className={styles.card}>
        <h2 className={styles.title}>Payment status</h2>
        {statuses.length ? (
          <div className={styles.donutWrap}>
            <svg viewBox="0 0 42 42" className={styles.donut} role="img" aria-label="Purchases by payment status">
              {statuses.map(([name, count], i) => {
                const share = (count / rows.length) * 100;
                const start = offset;
                offset += share;
                return (
                  <circle key={name} className={`${styles.slice} ${styles[`c${i % 5}`]}`} cx="21" cy="21" r="16" pathLength="100" strokeDasharray={`${share} ${100 - share}`} strokeDashoffset={-start}>
                    <title>{`${name}: ${count}`}</title>
                  </circle>
                );
              })}
            </svg>
            <ul className={styles.legend}>
              {statuses.map(([name, count], i) => (
                <li key={name}>
                  <svg width="12" height="12" aria-hidden>
                    <circle className={`${styles.swatch} ${styles[`c${i % 5}`]}`} cx="6" cy="6" r="6" />
                  </svg>
                  <span>{name}</span>
                  <strong>{count} ({Math.round((count / rows.length) * 100)}%)</strong>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className={styles.missing}>No status field found in the purchase data.</p>
        )}
      </section>
    </div>
  );
}