'use client';

import React, { useId, useState } from 'react';
import styles from './FaqSection.module.css';

const FAQS = [
  {
    q: 'Can I preview a theme before purchasing?',
    a: 'Yes! Preview either theme to explore the full experience, animations, and interactive features before choosing one.',
  },
  {
    q: 'Can I buy multiple themes under one account?',
    a: 'Yes. Purchases made with the same email can be managed together from one simple account dashboard.',
  },
  {
    q: 'Do draft edits affect my live published website?',
    a: 'No. You can personalize and save drafts safely. Your public celebration link updates only when you publish.',
  },
  {
    q: 'What payment methods are supported?',
    a: 'Secure checkout is available through Razorpay for domestic and international credit and debit cards.',
  },
];

export function FaqSection() {
  const baseId = useId();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (index: number) => setOpenIndex((current) => (current === index ? null : index));

  return (
    <section id="faq" className={styles.section}>
      <span className={`${styles.ring} ${styles.ringOne}`} aria-hidden="true" />
      <span className={`${styles.ring} ${styles.ringTwo}`} aria-hidden="true" />
      <span className={`${styles.float} ${styles.floatStar}`} aria-hidden="true">★</span>
      <span className={`${styles.float} ${styles.floatHeart}`} aria-hidden="true">♥</span>
      <span className={`${styles.float} ${styles.floatSpark}`} aria-hidden="true">✦</span>

      <div className={styles.container}>
        <div className={styles.layout}>
          {/* ───────── Intro column ───────── */}
          <div className={styles.intro}>
            <span className={styles.badge}>
              <span aria-hidden="true">🎉</span> Helpful answers
            </span>

            <h2 className={styles.heading}>
              Questions about your
              <span className={styles.headingAccent}>celebration website?</span>
            </h2>

            <p className={styles.lead}>
              Everything you need to know before you pick a theme, personalize it and publish.
            </p>

            <div className={styles.helpCard}>
              <span className={styles.helpIcon} aria-hidden="true">💬</span>
              <div className={styles.helpText}>
                <strong>Still curious?</strong>
                <span>Send us a message and we&apos;ll reply right away.</span>
              </div>
              <a href="#contact" className={styles.helpLink}>
                Ask us <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>

          {/* ───────── Accordion ───────── */}
          <div className={styles.list}>
            {FAQS.map((faq, index) => {
              const open = openIndex === index;
              const buttonId = `${baseId}-btn-${index}`;
              const panelId = `${baseId}-panel-${index}`;

              return (
                <div key={faq.q} className={styles.item} data-open={open}>
                  <h3 className={styles.itemHeading}>
                    <button
                      type="button"
                      id={buttonId}
                      className={styles.trigger}
                      aria-expanded={open}
                      aria-controls={panelId}
                      onClick={() => toggle(index)}
                    >
                      <span className={styles.qMark} aria-hidden="true">?</span>
                      <span className={styles.question}>{faq.q}</span>
                      <span className={styles.chevron} aria-hidden="true">
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="m6 9 6 6 6-6" />
                        </svg>
                      </span>
                    </button>
                  </h3>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className={styles.panel}
                  >
                    <div className={styles.panelInner}>
                      <p className={styles.answer}>{faq.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}