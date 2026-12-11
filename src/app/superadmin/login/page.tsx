'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Fredoka, Nunito_Sans } from 'next/font/google';
import {
  ArrowLeft,
  Cake,
  CircleAlert,
  CircleCheck,
  Eye,
  EyeOff,
  Gift,
  KeyRound,
  LoaderCircle,
  Lock,
  Mail,
  PartyPopper,
} from 'lucide-react';
import styles from './page.module.css';

const display = Fredoka({ subsets: ['latin'], variable: '--font-display' });
const body = Nunito_Sans({ subsets: ['latin'], variable: '--font-body' });

const CANDLES = 5;

export default function SuperAdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resetMsg, setResetMsg] = useState('');
  const [forgotMode, setForgotMode] = useState(false);

  const activePassword = forgotMode ? newPassword : password;
  const litCandles = Math.min(CANDLES, Math.ceil(activePassword.length / 2));

  const switchMode = (forgot: boolean) => {
    setForgotMode(forgot);
    setShowPassword(false);
    setError('');
    setResetMsg('');
  };

  const handleLogin = async () => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Login failed');
    if (data.user?.role !== 'SUPER_ADMIN') {
      throw new Error('Access denied. Super Admin account required.');
    }
    router.push('/superadmin/dashboard');
  };

  const handleReset = async () => {
    const res = await fetch('/api/superadmin/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Reset failed');
    switchMode(false);
    setNewPassword('');
    setResetMsg(data.message || 'Password updated!');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResetMsg('');
    try {
      await (forgotMode ? handleReset() : handleLogin());
    } catch (err: unknown) {
      const fallback = forgotMode ? 'Reset failed' : 'Login failed';
      setError(err instanceof Error ? err.message : fallback);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={`${styles.page} ${display.variable} ${body.variable}`}>
      <div className={styles.card}>
        <section className={styles.party}>
          <div className={styles.brand}>
            <PartyPopper size={24} aria-hidden />
            <span>Birthday Showcase</span>
          </div>

          <h1 className={styles.headline}>Every party starts backstage.</h1>
          <p className={styles.intro}>
            Track theme purchases, revenue and every customer’s birthday website.
          </p>

          {/* Candles light up as the password is typed */}
          <div className={styles.cake} aria-hidden>
            <div className={styles.candles}>
              {Array.from({ length: CANDLES }, (_, i) => (
                <span
                  key={i}
                  className={`${styles.candle} ${i < litCandles ? styles.lit : ''}`}
                />
              ))}
            </div>
            <div className={styles.tierTop} />
            <div className={styles.tierBottom} />
            <div className={styles.plate} />
          </div>
        </section>

        <section className={styles.panel}>
          <div className={styles.badge}>
            {forgotMode ? <KeyRound size={28} aria-hidden /> : <Cake size={28} aria-hidden />}
          </div>
          <h2 className={styles.title}>
            {forgotMode ? 'Reset password' : 'Super Admin sign in'}
          </h2>

          {error && (
            <div className={`${styles.alert} ${styles.alertError}`} role="alert">
              <CircleAlert size={18} aria-hidden />
              <span>{error}</span>
            </div>
          )}
          {resetMsg && (
            <div className={`${styles.alert} ${styles.alertSuccess}`} role="status">
              <CircleCheck size={18} aria-hidden />
              <span>{resetMsg}</span>
            </div>
          )}

          <form className={styles.form} onSubmit={handleSubmit}>
            <label className={styles.field}>
              <span className={styles.label}>Email</span>
              <span className={styles.control}>
                <Mail size={18} aria-hidden />
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </span>
            </label>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="password">
                {forgotMode ? 'New password (min 6 characters)' : 'Password'}
              </label>
              <span className={styles.control}>
                <Lock size={18} aria-hidden />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={forgotMode ? 'new-password' : 'current-password'}
                  minLength={forgotMode ? 6 : undefined}
                  value={activePassword}
                  onChange={(e) =>
                    (forgotMode ? setNewPassword : setPassword)(e.target.value)
                  }
                  required
                />
                <button
                  type="button"
                  className={styles.toggle}
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </div>

            <button type="submit" className={styles.submit} disabled={loading}>
              {loading ? (
                <LoaderCircle size={20} className={styles.spin} aria-hidden />
              ) : (
                <Gift size={20} aria-hidden />
              )}
              {forgotMode
                ? loading ? 'Updating...' : 'Reset password'
                : loading ? 'Signing in...' : 'Sign in'}
            </button>

            <button
              type="button"
              className={styles.link}
              onClick={() => switchMode(!forgotMode)}
            >
              {forgotMode && <ArrowLeft size={16} aria-hidden />}
              {forgotMode ? 'Back to sign in' : 'Forgot password?'}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}