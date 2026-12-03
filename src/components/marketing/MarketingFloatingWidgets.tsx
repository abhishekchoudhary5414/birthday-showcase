'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';

import styles from './MarketingFloatingWidgets.module.css';

const COUNTRY_CODES = [
  { code: '+91', label: 'IN +91' },
  { code: '+1', label: 'US/CA +1' },
  { code: '+44', label: 'UK +44' },
  { code: '+971', label: 'UAE +971' },
  { code: '+61', label: 'AU +61' },
  { code: '+65', label: 'SG +65' },
  { code: '+49', label: 'DE +49' },
  { code: '+33', label: 'FR +33' },
  { code: '+81', label: 'JP +81' },
  { code: '+966', label: 'SA +966' },
];

const WHATSAPP_URL =
  'https://wa.me/919264248504?text=Hi!%20I%20would%20like%20to%20know%20more%20about%20BirthdayShowcase%20themes.';

const AUTO_OPEN_KEY = 'enquiry_popup_seen';

/* ---------- Inline SVG icons (no icon library needed) ---------- */
type IconProps = { className?: string };

const SupportIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true">
    <path d="M21 12.22C21 6.73 16.74 3 12 3c-4.69 0-9 3.65-9 9.28-.6.34-1 .98-1 1.72v2c0 1.1.9 2 2 2h1v-6.1c0-3.87 3.13-7 7-7s7 3.13 7 7V19h-8v2h8c1.1 0 2-.9 2-2v-1.22c.59-.31 1-.92 1-1.64v-2.3c0-.7-.41-1.31-1-1.62z" />
    <circle cx="9" cy="12" r="1" />
    <circle cx="15" cy="12" r="1" />
    <path d="M18 11.03A6.04 6.04 0 0 0 12.05 6c-3.03 0-6.29 2.51-6.03 6.45a8.075 8.075 0 0 0 4.86-5.89c1.31 2.63 4 4.44 7.12 4.47z" />
  </svg>
);

const WhatsAppIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true">
    <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.14-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.05 21.8a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.89 9.88zM20.52 3.45A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.17-3.48-8.41z" />
  </svg>
);

const CloseIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

const CheckIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

export function MarketingFloatingWidgets() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const openDialog = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const closeDialog = useCallback(() => {
    dialogRef.current?.close();
  }, []);

  // Auto-open once per browser session, 2s after load
  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(AUTO_OPEN_KEY) === '1';
    } catch {
      /* storage unavailable */
    }
    if (seen) return;

    const timer = setTimeout(() => {
      openDialog();
      try {
        sessionStorage.setItem(AUTO_OPEN_KEY, '1');
      } catch {
        /* ignore */
      }
    }, 2000);
    return () => clearTimeout(timer);
  }, [openDialog]);

  const handleFabClick = () => {
    setSent(false);
    setError('');
    openDialog();
  };

  // Close when the dimmed backdrop is clicked
  const handleDialogClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === e.currentTarget) closeDialog();
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting || !name.trim() || !message.trim()) return;
    setSubmitting(true);
    setError('');

    const fullPhone = phone.trim() ? `${countryCode} ${phone.trim()}` : '';

    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: fullPhone,
          message: message.trim(),
          source: 'enquiry_popup',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit enquiry');
      setSent(true);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to submit enquiry');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className={styles.fabStack}>
        <button
          type="button"
          className={`${styles.fab} ${styles.fabEnquiry}`}
          onClick={handleFabClick}
          aria-label="Open quick enquiry"
          data-tip="Quick enquiry"
        >
          <SupportIcon />
        </button>
        <a
          className={`${styles.fab} ${styles.fabWhatsapp}`}
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          data-tip="Chat on WhatsApp"
        >
          <WhatsAppIcon />
        </a>
      </div>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        onClick={handleDialogClick}
        aria-labelledby="enquiry-title"
      >
        <div className={styles.panel}>
          <header className={styles.header}>
            <div>
              <h2 id="enquiry-title" className={styles.title}>
                Plan your birthday website
              </h2>
              <p className={styles.subtitle}>Tell us what you need. We reply shortly.</p>
            </div>
            <button type="button" className={styles.closeBtn} onClick={closeDialog} aria-label="Close enquiry form">
              <CloseIcon />
            </button>
          </header>

          {sent ? (
            <div className={styles.success} role="status">
              <span className={styles.successIcon}>
                <CheckIcon />
              </span>
              <h3 className={styles.successTitle}>Enquiry sent</h3>
              <p className={styles.successText}>Thank you! Our team will reach out to you shortly.</p>
              <button type="button" className={styles.primaryBtn} onClick={closeDialog}>
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className={styles.form}>
              {error && (
                <div className={styles.error} role="alert">
                  {error}
                </div>
              )}

              <div className={styles.field}>
                <label htmlFor="enq-name" className={styles.label}>
                  Your name <span className={styles.req}>*</span>
                </label>
                <input
                  id="enq-name"
                  className={styles.input}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  required
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="enq-email" className={styles.label}>
                  Email address
                </label>
                <input
                  id="enq-email"
                  className={styles.input}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="enq-phone" className={styles.label}>
                  Phone / WhatsApp
                </label>
                <div className={styles.phoneRow}>
                  <select
                    className={`${styles.input} ${styles.select}`}
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    aria-label="Country code"
                  >
                    {COUNTRY_CODES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <input
                    id="enq-phone"
                    className={styles.input}
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="enq-message" className={styles.label}>
                  Message <span className={styles.req}>*</span>
                </label>
                <textarea
                  id="enq-message"
                  className={`${styles.input} ${styles.textarea}`}
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                />
              </div>

              <div className={styles.actions}>
            
                <button type="submit" className={styles.primaryBtn} disabled={submitting}>
                  {submitting && <span className={styles.spinner} aria-hidden="true" />}
                  {submitting ? 'Sending…' : 'Send enquiry'}
                </button>
              </div>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}