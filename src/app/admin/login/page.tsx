'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import MailRoundedIcon from '@mui/icons-material/MailRounded';
import LockRoundedIcon from '@mui/icons-material/LockRounded';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CelebrationIcon from '@mui/icons-material/Celebration';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorRoundedIcon from '@mui/icons-material/ErrorRounded';

import styles from './page.module.css';

const FEATURES = [
  'Edit your site and publish instantly',
  'Track guests, wishes and gifts',
  'Keep every photo and memory in one place',
];

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      router.push(data.mustChangePassword ? '/admin/change-password' : '/admin/dashboard');
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed');
      setLoading(false);
    }
  };

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        {/* Bunting: the one decorative moment. Pure CSS, no images. */}
        <div className={styles.bunting} aria-hidden="true">
          {Array.from({ length: 14 }).map((_, i) => (
            <span key={i} className={styles.flag} />
          ))}
        </div>

        <aside className={styles.visual}>
          <div className={styles.brand}>
            <span className={styles.brandIcon}>
              <CelebrationIcon fontSize="inherit" />
            </span>
            <span className={styles.brandText}>Grace Birthday</span>
          </div>

          <div className={styles.visualCopy}>
            <h2 className={styles.visualTitle}>Make every celebration shine.</h2>
            <p className={styles.visualDescription}>
              Manage your website, guests, wishes, media and memories from one dashboard.
            </p>
          </div>

          <ul className={styles.featureList}>
            {FEATURES.map((item) => (
              <li className={styles.featureItem} key={item}>
                <CheckCircleIcon fontSize="inherit" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </aside>

        <section className={styles.formPanel}>
          <div className={styles.formWrap}>
            <div className={styles.mobileBrand}>
              <span className={styles.brandIcon}>
                <CelebrationIcon fontSize="inherit" />
              </span>
              <span className={styles.brandTextDark}>Grace Birthday</span>
            </div>

            <h1 className={styles.formTitle}>Welcome back</h1>
            <p className={styles.formSubtitle}>Sign in to open your dashboard.</p>

            <div aria-live="polite">
              {error && (
                <div className={styles.alert} role="alert">
                  <ErrorRoundedIcon fontSize="small" />
                  <span>{error}</span>
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} className={styles.form} noValidate={false}>
              <div className={styles.field}>
                <label htmlFor="email" className={styles.label}>
                  Email address
                </label>
                <div className={styles.inputWrap}>
                  <MailRoundedIcon className={styles.inputIcon} />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value.trimStart())}
                    onBlur={() => setEmail((v) => v.trim().toLowerCase())}
                    aria-invalid={Boolean(error)}
                    className={styles.input}
                  />
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="password" className={styles.label}>
                  Password
                </label>
                <div className={styles.inputWrap}>
                  <LockRoundedIcon className={styles.inputIcon} />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    aria-invalid={Boolean(error)}
                    className={`${styles.input} ${styles.inputWithToggle}`}
                  />
                  <button
                    type="button"
                    className={styles.toggle}
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                  </button>
                </div>
              </div>

              <button type="submit" className={styles.submit} disabled={loading}>
                {loading && <span className={styles.spinner} aria-hidden="true" />}
                {loading ? 'Signing in…' : 'Sign in'}
              </button>
            </form>

            <div className={styles.footerRow}>
              <span className={styles.footerText}>Customer access only</span>
              <Link href="/" className={styles.backLink}>
                <ArrowBackIcon fontSize="inherit" />
                Back to showcase
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
