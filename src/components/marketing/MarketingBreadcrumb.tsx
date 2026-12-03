import React from 'react';
import Link from 'next/link';
import styles from './MarketingBreadcrumb.module.css';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface Props {
  items: BreadcrumbItem[];
  backHref?: string;
  backLabel?: string;
}

export function MarketingBreadcrumb({
  items,
  backHref,
  backLabel = 'Back',
}: Props) {
  const fallbackBack = items.length > 1 ? items[items.length - 2].href : '/';
  const resolvedBackHref = backHref || fallbackBack || '/';

  return (
    <nav className={styles.breadcrumbBar} aria-label="Breadcrumb">
      <div className={styles.container}>
        <Link href={resolvedBackHref} className={styles.backButton}>
          <span aria-hidden="true">←</span>
          {backLabel}
        </Link>

        <ol className={styles.list}>
          {items.map((item, index) => {
            const isLast = index === items.length - 1;
            return (
              <li className={styles.item} key={`${item.label}-${index}`}>
                {isLast || !item.href ? (
                  <span className={styles.current} aria-current="page">{item.label}</span>
                ) : (
                  <Link className={styles.link} href={item.href}>{item.label}</Link>
                )}
                {!isLast && <span className={styles.separator} aria-hidden="true">/</span>}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
