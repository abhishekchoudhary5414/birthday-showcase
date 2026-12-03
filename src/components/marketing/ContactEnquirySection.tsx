'use client';

import React, { useState } from 'react';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import MusicNoteRoundedIcon from '@mui/icons-material/MusicNoteRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import BoltRoundedIcon from '@mui/icons-material/BoltRounded';
import CardGiftcardRoundedIcon from '@mui/icons-material/CardGiftcardRounded';
import ChatBubbleRoundedIcon from '@mui/icons-material/ChatBubbleRounded';
import CelebrationRoundedIcon from '@mui/icons-material/CelebrationRounded';
import styles from './ContactEnquirySection.module.css';

const COUNTRY_CODES = [
  { code: '+91', label: '🇮🇳 +91 India' },
  { code: '+1', label: '🇺🇸 +1 US/Canada' },
  { code: '+44', label: '🇬🇧 +44 UK' },
  { code: '+971', label: '🇦🇪 +971 UAE' },
  { code: '+61', label: '🇦🇺 +61 Australia' },
  { code: '+65', label: '🇸🇬 +65 Singapore' },
  { code: '+49', label: '🇩🇪 +49 Germany' },
  { code: '+33', label: '🇫🇷 +33 France' },
  { code: '+81', label: '🇯🇵 +81 Japan' },
  { code: '+966', label: '🇸🇦 +966 Saudi Arabia' },
];

const TOPICS = [
  { id: 'custom', icon: '🎨', label: 'Custom theme', template: 'Hi! I would like a custom birthday theme. ' },
  { id: 'pricing', icon: '💰', label: 'Pricing', template: 'Hi! I have a question about pricing. ' },
  { id: 'setup', icon: '🛠️', label: 'Setup help', template: 'Hi! I need help setting up my birthday website. ' },
  { id: 'other', icon: '💬', label: 'Something else', template: '' },
];

const MAX_MESSAGE = 1000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FieldName = 'name' | 'email' | 'message';

function SendIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 2 11 13" />
      <path d="M22 2 15 22l-4-9-9-4 20-7Z" />
    </svg>
  );
}

export function ContactEnquirySection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState('+1');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [topic, setTopic] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [touched, setTouched] = useState<Record<FieldName, boolean>>({
    name: false,
    email: false,
    message: false,
  });

  const errors: Record<FieldName, string> = {
    name: name.trim() ? '' : 'Please tell us your name.',
    email: email.trim() && !EMAIL_RE.test(email.trim()) ? 'Enter a valid email address.' : '',
    message: message.trim() ? '' : 'Write a short message so we can help.',
  };

  const shown = (field: FieldName) => (touched[field] ? errors[field] : '');
  const touch = (field: FieldName) => setTouched((prev) => ({ ...prev, [field]: true }));

  const pickTopic = (id: string) => {
    const picked = TOPICS.find((t) => t.id === id);
    if (!picked) return;
    setTopic(id);
    const isTemplateOnly = !message.trim() || TOPICS.some((t) => t.template && t.template === message);
    if (isTemplateOnly) setMessage(picked.template);
  };

  const resetForm = () => {
    setName('');
    setEmail('');
    setPhone('');
    setMessage('');
    setTopic('');
    setTouched({ name: false, email: false, message: false });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, email: true, message: true });
    if (errors.name || errors.email || errors.message) return;

    setSubmitting(true);
    setError('');
    setSent(false);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone: phone.trim() ? `${countryCode} ${phone.trim()}` : '',
          message,
          source: 'contact_section',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit');
      setSent(true);
      resetForm();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to submit');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className={styles.section}>
      <span className={`${styles.ring} ${styles.ringOne}`} aria-hidden="true" />
      <span className={`${styles.ring} ${styles.ringTwo}`} aria-hidden="true" />
      <span className={`${styles.float} ${styles.floatStar}`} aria-hidden="true">★</span>
      <span className={`${styles.float} ${styles.floatHeart}`} aria-hidden="true">♥</span>
      <span className={`${styles.float} ${styles.floatNote}`} aria-hidden="true">♪</span>

      <div className={styles.container}>
        <div className={styles.card}>
          {/* ───────── Info panel ───────── */}
          <aside className={styles.info}>
            <span className={styles.infoBadge}>
              <span aria-hidden="true">✦</span> We&apos;re here to help
            </span>
            <h2 className={styles.infoTitle}>Have questions? Contact us</h2>
            <p className={styles.infoText}>
              Send us an enquiry about custom birthday themes, pricing, or setup — we&apos;ll reply right away.
            </p>

            <ul className={styles.perks}>
              <li className={styles.perk}>
                <span className={styles.perkIcon} aria-hidden="true">⚡</span>
                <span>
                  <strong>Quick replies</strong>
                  <span>Real people, usually within a few hours</span>
                </span>
              </li>
              <li className={styles.perk}>
                <span className={styles.perkIcon} aria-hidden="true">🎁</span>
                <span>
                  <strong>Custom themes</strong>
                  <span>Tell us the party idea and we&apos;ll shape it</span>
                </span>
              </li>
              <li className={styles.perk}>
                <span className={styles.perkIcon} aria-hidden="true">💬</span>
                <span>
                  <strong>Phone or WhatsApp</strong>
                  <span>Add your number and we&apos;ll reach out there</span>
                </span>
              </li>
            </ul>

            <span className={styles.infoCircle} aria-hidden="true" />
          </aside>

          {/* ───────── Form panel ───────── */}
          <div className={styles.formPanel}>
            {sent ? (
              <div className={styles.success} role="status">
                <span className={styles.successBadge} aria-hidden="true">🎉</span>
                <h3 className={styles.successTitle}>Message received!</h3>
                <p className={styles.successText}>
                  Thank you! Your message has been received. We&apos;ll get back to you very soon.
                </p>
                <button type="button" className={styles.secondaryBtn} onClick={() => setSent(false)}>
                  Send another message
                </button>
              </div>
            ) : (
              <form className={styles.form} onSubmit={handleSubmit} noValidate>
                {error && (
                  <div className={styles.alert} role="alert">
                    <span className={styles.alertIcon} aria-hidden="true">!</span>
                    <span>{error}</span>
                  </div>
                )}

         

                <div className={styles.grid}>
                  <div className={styles.field}>
                    <label htmlFor="ce-name" className={styles.label}>Your name</label>
                    <input
                      id="ce-name"
                      className={styles.input}
                      value={name}
                      autoComplete="name"
                      placeholder="e.g. Priya Sharma"
                      aria-invalid={Boolean(shown('name'))}
                      aria-describedby={shown('name') ? 'ce-name-err' : undefined}
                      onChange={(e) => setName(e.target.value)}
                      onBlur={() => touch('name')}
                    />
                    {shown('name') && <p id="ce-name-err" className={styles.fieldError}>{shown('name')}</p>}
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="ce-email" className={styles.label}>Email address</label>
                    <input
                      id="ce-email"
                      type="email"
                      inputMode="email"
                      className={styles.input}
                      value={email}
                      autoComplete="email"
                      placeholder="you@example.com"
                      aria-invalid={Boolean(shown('email'))}
                      aria-describedby={shown('email') ? 'ce-email-err' : undefined}
                      onChange={(e) => setEmail(e.target.value)}
                      onBlur={() => touch('email')}
                    />
                    {shown('email') && <p id="ce-email-err" className={styles.fieldError}>{shown('email')}</p>}
                  </div>
                </div>

                <div className={styles.field}>
                  <label htmlFor="ce-phone" className={styles.label}>Phone / WhatsApp</label>
                  <div className={styles.phoneGroup}>
                    <select
                      aria-label="Country code"
                      className={`${styles.input} ${styles.select}`}
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                    >
                      {COUNTRY_CODES.map((c) => (
                        <option key={c.code} value={c.code}>{c.label}</option>
                      ))}
                    </select>
                    <input
                      id="ce-phone"
                      type="tel"
                      inputMode="tel"
                      className={styles.input}
                      value={phone}
                      autoComplete="tel-national"
                      placeholder="Optional"
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </div>

                <div className={styles.field}>
                  <div className={styles.labelRow}>
                    <label htmlFor="ce-message" className={styles.label}>Your message</label>
                    <span className={styles.counter} data-near={message.length > MAX_MESSAGE - 100}>
                      {message.length}/{MAX_MESSAGE}
                    </span>
                  </div>
                  <textarea
                    id="ce-message"
                    className={`${styles.input} ${styles.textarea}`}
                    rows={4}
                    maxLength={MAX_MESSAGE}
                    value={message}
                    placeholder="Tell us about your party idea…"
                    aria-invalid={Boolean(shown('message'))}
                    aria-describedby={shown('message') ? 'ce-message-err' : undefined}
                    onChange={(e) => setMessage(e.target.value)}
                    onBlur={() => touch('message')}
                  />
                  {shown('message') && <p id="ce-message-err" className={styles.fieldError}>{shown('message')}</p>}
                </div>

                <button type="submit" className={styles.submit} disabled={submitting}>
                  {submitting ? <span className={styles.spinner} aria-hidden="true" /> : <SendIcon />}
                  {submitting ? 'Sending…' : 'Send message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}