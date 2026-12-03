'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { getThemeDefinition } from '@/themes/registry';
import { getThemePricing } from '@/themes/pricing';
import { ShowcaseNavbar } from '@/components/marketing/ShowcaseNavbar';
import { MarketingBreadcrumb } from '@/components/marketing/MarketingBreadcrumb';
import styles from './Checkout.module.css';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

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
  const [alreadyOwned, setAlreadyOwned] = useState(false);
  const [checkingOwnership, setCheckingOwnership] = useState(false);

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

  useEffect(() => {
    if (window.Razorpay) return;
    const existing = document.querySelector<HTMLScriptElement>('script[data-birthday-razorpay]');
    if (existing) return;
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.dataset.birthdayRazorpay = 'true';
    document.body.appendChild(script);
  }, []);

  const waitForRazorpay = async () => {
    for (let attempt = 0; attempt < 30; attempt += 1) {
      if (window.Razorpay) return true;
      await new Promise((resolve) => window.setTimeout(resolve, 100));
    }
    return false;
  };

  const checkoutTheme = selectedThemeState;
  const themeName = checkoutTheme?.name || 'BirthdayShowcase Premium';
  const configuredPricing = checkoutTheme
    ? getThemePricing(checkoutTheme.slug, {
        priceUsd: checkoutTheme.priceUsd,
        priceInr: checkoutTheme.priceInr,
      })
    : { priceUsd: FALLBACK_USD, priceInr: FALLBACK_INR };
  const priceUsd = configuredPricing.priceUsd;
  const priceInr = configuredPricing.priceInr;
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

  useEffect(() => {
    if (!checkoutTheme || !EMAIL_RE.test(email.trim())) {
      setAlreadyOwned(false);
      setCheckingOwnership(false);
      return;
    }

    const timeout = window.setTimeout(async () => {
      setCheckingOwnership(true);
      try {
        const res = await fetch(`/api/payments/create-order?themeSlug=${encodeURIComponent(checkoutTheme.slug)}&email=${encodeURIComponent(email.trim().toLowerCase())}`);
        const data = await res.json().catch(() => ({}));
        setAlreadyOwned(res.ok && Boolean(data.owned));
      } catch {
        setAlreadyOwned(false);
      } finally {
        setCheckingOwnership(false);
      }
    }, 400);

    return () => window.clearTimeout(timeout);
  }, [email, checkoutTheme]);

  const ageNumber = Math.min(120, Math.max(1, Number(kidAge) || 1));
  const changeAge = (delta: number) => setKidAge(String(Math.min(120, Math.max(1, ageNumber + delta))));

  const handlePay = async () => {
    setTouched({ name: true, email: true, kidName: true });

    if (alreadyOwned) {
      setError('Theme already exists for this email address. Please login to manage it.');
      return;
    }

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
          provider: 'RAZORPAY',
          currency,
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

      if (currency === 'INR' || currency === 'USD') {
        if (data.simulated) {
          const verifyRes = await fetch('/api/payments/razorpay/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              orderId: data.orderId,
              razorpayOrderId: data.providerOrderId,
              razorpayPaymentId: `sim_pay_${Date.now()}`,
              razorpaySignature: 'simulated',
              simulated: true,
            }),
          });
          const verifyData = await verifyRes.json().catch(() => ({}));
          if (!verifyRes.ok) throw new Error(verifyData.error || 'Payment verification failed.');
          router.push(`/payment/success?orderId=${encodeURIComponent(data.orderId || 'ORD-SUCCESS')}`);
          return;
        }

        if (!(await waitForRazorpay()) || !window.Razorpay) {
          throw new Error('Razorpay checkout could not load. Please check your connection and try again.');
        }

        const rzp = new window.Razorpay({
          key: data.keyId,
          amount: data.amount,
          currency: data.currency,
          name: 'BirthdayShowcase',
          description: themeName,
          order_id: data.providerOrderId,
          prefill: { name: name.trim(), email: email.trim() },
          theme: { color: '#ad1457' },
          modal: {
            ondismiss: () => {
              setLoading(false);
              setError('Payment was cancelled. No charge was made.');
            },
          },
          handler: async (response: Record<string, string>) => {
            try {
              setLoading(true);
              const verifyRes = await fetch('/api/payments/razorpay/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  orderId: data.orderId,
                  razorpayOrderId: response.razorpay_order_id,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpaySignature: response.razorpay_signature,
                }),
              });
              const verifyData = await verifyRes.json().catch(() => ({}));
              if (!verifyRes.ok) throw new Error(verifyData.error || 'Payment verification failed.');
              router.push(`/payment/success?orderId=${encodeURIComponent(data.orderId || 'ORD-SUCCESS')}`);
            } catch (verificationError) {
              setError(verificationError instanceof Error ? verificationError.message : 'Payment verification failed.');
              setLoading(false);
            }
          },
        });
        rzp.open();
        setLoading(false);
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
                  ) : alreadyOwned ? (
                    <div id="co-email-hint" className={styles.alert} role="status">
                      <span className={styles.alertIcon} aria-hidden="true">✓</span>
                      <span>
                        This theme already exists for <strong>{email.trim()}</strong>.{' '}
                        <a href="/admin/login">Login to manage it</a>
                      </span>
                    </div>
                  ) : checkingOwnership ? (
                    <p id="co-email-hint" className={styles.hint}>Checking existing theme purchase…</p>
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
                  {currency === 'USD' ? 'International cards processed securely via Razorpay.' : 'UPI, cards and net banking via Razorpay.'}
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

                <button type="submit" form="checkout-form" className={`${styles.payBtn} ${styles.payDesktop}`} disabled={loading || alreadyOwned || checkingOwnership}>
                  {loading ? <span className={styles.spinner} aria-hidden="true" /> : <LockIcon />}
                  {alreadyOwned ? 'Theme already exists' : payLabel}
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
        <button type="submit" form="checkout-form" className={styles.payBtn} disabled={loading || alreadyOwned}>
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