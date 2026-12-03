'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { getThemeDefinition } from '@/themes/registry';
import { ShowcaseNavbar } from '@/components/marketing/ShowcaseNavbar';
import { MarketingBreadcrumb } from '@/components/marketing/MarketingBreadcrumb';
import styles from './Checkout.module.css';

const FEATURES = [
  'Personalized birthday website with custom URL',
  'Online RSVP & Gmail guest invitations',
  'Photo gallery & Google Drive sync',
  'Birthday Wish Wall & interactive Quiz',
  'YouTube Live stream & Instagram hashtag feed',
];

const FALLBACK_USD = 49;
const FALLBACK_INR = 4999;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Currency = 'USD' | 'INR';
type FieldName = 'name' | 'email' | 'kidName';

/* ---------- tiny inline icons (inherit currentColor) ---------- */

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12.5 4.5 4.5L19 7" />
    </svg>
  );
}

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const slug = searchParams.get('slug') || '';
  const selectedTheme = getThemeDefinition(slug);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [kidName, setKidName] = useState('');
  const [kidAge, setKidAge] = useState('1');
  const [currency, setCurrency] = useState<Currency>('USD');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [touched, setTouched] = useState<Record<FieldName, boolean>>({
    name: false,
    email: false,
    kidName: false,
  });
  const [selectedThemeState, setSelectedThemeState] = useState(selectedTheme);

  useEffect(() => {
    if (selectedThemeState) {
      window.sessionStorage.setItem('checkoutThemeSlug', selectedThemeState.slug);
      window.history.replaceState(null, '', '/checkout');
      return;
    }

    const storedSlug = window.sessionStorage.getItem('checkoutThemeSlug');
    if (storedSlug) {
      setSelectedThemeState(getThemeDefinition(storedSlug));
      window.history.replaceState(null, '', '/checkout');
    }
  }, [selectedThemeState]);

  const checkoutTheme = selectedThemeState;
  const themeName = checkoutTheme?.name || 'BirthdayShowcase Premium';
  const priceUsd = checkoutTheme?.priceUsd || FALLBACK_USD;
  const priceInr = checkoutTheme?.priceInr || FALLBACK_INR;
  const priceLabel = currency === 'USD' ? `$${priceUsd}` : `₹${priceInr.toLocaleString('en-IN')}`;
  const altPriceLabel = currency === 'USD' ? `₹${priceInr.toLocaleString('en-IN')}` : `$${priceUsd}`;

  const fieldErrors = useMemo<Record<FieldName, string>>(
    () => ({
      name: name.trim() ? '' : 'Enter your full name.',
      email: !email.trim() ? 'Enter your email address.' : EMAIL_RE.test(email.trim()) ? '' : 'Enter a valid email address.',
      kidName: kidName.trim() ? '' : "Enter the birthday star's name.",
    }),
    [name, email, kidName],
  );

  const showError = (field: FieldName) => (touched[field] ? fieldErrors[field] : '');
  const markTouched = (field: FieldName) => setTouched((prev) => ({ ...prev, [field]: true }));

  const ageNumber = Math.min(120, Math.max(1, Number(kidAge) || 1));
  const changeAge = (delta: number) => setKidAge(String(Math.min(120, Math.max(1, ageNumber + delta))));

  const handlePay = async () => {
    setTouched({ name: true, email: true, kidName: true });

    if (fieldErrors.name || fieldErrors.email || fieldErrors.kidName) {
      setError('Please fix the highlighted fields to continue.');
      return;
    }

    if (!checkoutTheme) {
      setError('Please select a valid theme before continuing.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          themeSlug: checkoutTheme.slug,
          customerName: name.trim(),
          customerEmail: email.trim().toLowerCase(),
          kidName: kidName.trim(),
          kidAge: ageNumber,
          provider: currency === 'USD' ? 'STRIPE' : 'RAZORPAY',
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        router.push(`/payment/failure?reason=${encodeURIComponent(data.error || 'Payment could not be initiated')}`);
        return;
      }
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      router.push(`/payment/success?orderId=${encodeURIComponent(data.orderId || data.id || 'ORD-SUCCESS')}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start checkout.');
    } finally {
      setLoading(false);
    }
  };

  const payLabel = loading ? 'Processing…' : `Pay ${priceLabel} & publish`;

  return (
    <div className={styles.page}>
      <ShowcaseNavbar />


      <main className={styles.main}>
        <MarketingBreadcrumb
          items={[
            { label: 'Home', href: '/' },
            { label: 'Birthday Themes', href: '/theme' },
            ...(checkoutTheme ? [{ label: checkoutTheme.name, href: `/themes/${checkoutTheme.slug}` }] : []),
            { label: 'Checkout' },
          ]}
          backHref={checkoutTheme ? `/themes/${checkoutTheme.slug}` : '/theme'}
          backLabel="Back to Theme"
        />
        <span className={`${styles.ring} ${styles.ringOne}`} aria-hidden="true" />
        <span className={`${styles.ring} ${styles.ringTwo}`} aria-hidden="true" />
        <span className={`${styles.float} ${styles.floatStar}`} aria-hidden="true">★</span>
        <span className={`${styles.float} ${styles.floatHeart}`} aria-hidden="true">♥</span>

        <div className={styles.container}>
          <header className={styles.header}>
            <span className={styles.badge}>
              <span aria-hidden="true">✦</span> 1-Time Celebration Pass
            </span>
            <h1 className={styles.title}>Almost party time</h1>
            <p className={styles.subtitle}>
              Complete your order to publish your personalized birthday website.
            </p>
          </header>

          <div className={styles.layout}>
            {/* ───────── Form ───────── */}
            <form
              id="checkout-form"
              className={styles.formCard}
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                if (!loading) handlePay();
              }}
            >
              {error && (
                <div className={styles.alert} role="alert">
                  <span className={styles.alertIcon} aria-hidden="true">!</span>
                  <span>{error}</span>
                </div>
              )}

              {/* Step 1 */}
              <fieldset className={styles.group}>
                <legend className={styles.legend}>
                  <span className={styles.stepNum} aria-hidden="true">1</span>
                  Your details
                </legend>

                <div className={styles.field}>
                  <label htmlFor="co-name" className={styles.label}>Your full name</label>
                  <input
                    id="co-name"
                    className={styles.input}
                    value={name}
                    autoComplete="name"
                    placeholder="e.g. Priya Sharma"
                    aria-invalid={Boolean(showError('name'))}
                    aria-describedby={showError('name') ? 'co-name-err' : undefined}
                    onChange={(event) => setName(event.target.value)}
                    onBlur={() => markTouched('name')}
                  />
                  {showError('name') && <p id="co-name-err" className={styles.fieldError}>{showError('name')}</p>}
                </div>

                <div className={styles.field}>
                  <label htmlFor="co-email" className={styles.label}>Email address</label>
                  <input
                    id="co-email"
                    type="email"
                    inputMode="email"
                    className={styles.input}
                    value={email}
                    autoComplete="email"
                    placeholder="you@example.com"
                    aria-invalid={Boolean(showError('email'))}
                    aria-describedby={showError('email') ? 'co-email-err' : 'co-email-hint'}
                    onChange={(event) => setEmail(event.target.value)}
                    onBlur={() => markTouched('email')}
                  />
                  {showError('email') ? (
                    <p id="co-email-err" className={styles.fieldError}>{showError('email')}</p>
                  ) : (
                    <p id="co-email-hint" className={styles.hint}>Your activation link will be sent here.</p>
                  )}
                </div>
              </fieldset>

              {/* Step 2 */}
              <fieldset className={styles.group}>
                <legend className={styles.legend}>
                  <span className={styles.stepNum} aria-hidden="true">2</span>
                  Birthday star
                </legend>

                <div className={styles.row}>
                  <div className={`${styles.field} ${styles.grow}`}>
                    <label htmlFor="co-kid" className={styles.label}>Birthday kid&apos;s name</label>
                    <input
                      id="co-kid"
                      className={styles.input}
                      value={kidName}
                      placeholder="e.g. Grace"
                      aria-invalid={Boolean(showError('kidName'))}
                      aria-describedby={showError('kidName') ? 'co-kid-err' : undefined}
                      onChange={(event) => setKidName(event.target.value)}
                      onBlur={() => markTouched('kidName')}
                    />
                    {showError('kidName') && <p id="co-kid-err" className={styles.fieldError}>{showError('kidName')}</p>}
                  </div>

                  <div className={`${styles.field} ${styles.ageField}`}>
                    <label htmlFor="co-age" className={styles.label}>Turning age</label>
                    <div className={styles.stepper}>
                      <button
                        type="button"
                        className={styles.stepBtn}
                        onClick={() => changeAge(-1)}
                        disabled={ageNumber <= 1}
                        aria-label="Decrease age"
                      >
                        −
                      </button>
                      <input
                        id="co-age"
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={120}
                        className={styles.stepInput}
                        value={kidAge}
                        onChange={(event) => setKidAge(event.target.value)}
                        onBlur={() => setKidAge(String(ageNumber))}
                      />
                      <button
                        type="button"
                        className={styles.stepBtn}
                        onClick={() => changeAge(1)}
                        disabled={ageNumber >= 120}
                        aria-label="Increase age"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                {/* live preview of the star */}
                <div className={styles.liveCard} aria-live="polite">
                  <span className={styles.liveCake} aria-hidden="true">🎂</span>
                  <div>
                    <p className={styles.liveTitle}>
                      {kidName.trim() ? `${kidName.trim()} is turning ${ageNumber}!` : 'Your birthday star appears here'}
                    </p>
                    <p className={styles.liveSub}>yourparty.site/{checkoutTheme?.slug || 'your-theme'}</p>
                  </div>
                </div>
              </fieldset>

              {/* Step 3 */}
              <fieldset className={styles.group}>
                <legend className={styles.legend}>
                  <span className={styles.stepNum} aria-hidden="true">3</span>
                  Pay in
                </legend>

                <div className={styles.segment} role="radiogroup" aria-label="Payment currency" data-currency={currency}>
                  <span className={styles.segmentThumb} aria-hidden="true" />
                  <button
                    type="button"
                    role="radio"
                    aria-checked={currency === 'USD'}
                    className={styles.segmentBtn}
                    onClick={() => setCurrency('USD')}
                  >
                    ${priceUsd} USD
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={currency === 'INR'}
                    className={styles.segmentBtn}
                    onClick={() => setCurrency('INR')}
                  >
                    ₹{priceInr.toLocaleString('en-IN')} INR
                  </button>
                </div>
                <p className={styles.hint}>
                  {currency === 'USD' ? 'Card payments via Stripe.' : 'UPI, cards and net banking via Razorpay.'}
                </p>
              </fieldset>
            </form>

            {/* ───────── Order summary ───────── */}
            <aside className={styles.summary}>
              {checkoutTheme?.previewImage && (
                <div className={styles.summaryImageWrap}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={checkoutTheme.previewImage} alt={`${themeName} preview`} className={styles.summaryImage} />
                </div>
              )}

              <div className={styles.summaryBody}>
                <p className={styles.summaryLabel}>Your order</p>
                <h2 className={styles.summaryName}>{themeName}</h2>
                <p className={styles.summaryMeta}>Full access · Instant publish</p>

                <div className={styles.totalRow}>
                  <span className={styles.total}>{priceLabel}</span>
                  <span className={styles.altTotal}>≈ {altPriceLabel}</span>
                </div>

                <h3 className={styles.includedTitle}>What&apos;s included</h3>
                <ul className={styles.included}>
                  {FEATURES.map((feat) => (
                    <li key={feat} className={styles.includedItem}>
                      <span className={styles.tick}><CheckIcon /></span>
                      {feat}
                    </li>
                  ))}
                </ul>

                <button type="submit" form="checkout-form" className={`${styles.payBtn} ${styles.payDesktop}`} disabled={loading}>
                  {loading ? <span className={styles.spinner} aria-hidden="true" /> : <LockIcon />}
                  {payLabel}
                </button>
                <p className={styles.secure}>Secure checkout · Instant activation link</p>
              </div>
            </aside>
          </div>
        </div>
      </main>

      {/* Mobile / tablet sticky pay bar */}
      <div className={styles.mobileBar}>
        <div className={styles.mobileTotal}>
          <span className={styles.mobileTotalLabel}>Total</span>
          <span className={styles.mobileTotalValue}>{priceLabel}</span>
        </div>
        <button type="submit" form="checkout-form" className={styles.payBtn} disabled={loading}>
          {loading ? <span className={styles.spinner} aria-hidden="true" /> : <LockIcon />}
          {loading ? 'Processing…' : 'Pay & publish'}
        </button>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className={styles.loadingScreen}>
          <span className={styles.spinnerLarge} aria-label="Loading checkout" />
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}