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
  const [forgotMode, setForgotMode] = useState(false);
  const [step, setStep] = useState<'email' | 'otp' | 'password'>('email');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [success, setSuccess] = useState('');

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

  const handleForgotSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (step === 'email') {
        const res = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'send', email: email.trim().toLowerCase() }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to send reset OTP');
        setSuccess(data.message || 'Password reset OTP sent! Check your inbox.');
        setOtp('');
        setStep('otp');
      } else if (step === 'otp') {
        if (!/^\d{6}$/.test(otp)) throw new Error('Enter the 6-digit OTP');
        const res = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'verify', email: email.trim().toLowerCase(), otp }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Invalid OTP');
        setSuccess('OTP verified! Choose a new password.');
        setStep('password');
      } else if (step === 'password') {
        if (newPassword.length < 8) throw new Error('Password must be at least 8 characters');
        if (newPassword !== confirmPassword) throw new Error('Passwords do not match');
        const res = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'reset', email: email.trim().toLowerCase(), otp, password: newPassword }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to reset password');
        setSuccess(data.message || 'Password reset successful! You can now log in.');
        setForgotMode(false);
        setStep('email');
        setPassword('');
        setOtp('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Operation failed');
    } finally {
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
              {success && (
                <div className={styles.alertSuccess} role="alert">
                  <CheckCircleIcon fontSize="small" />
                  <span>{success}</span>
                </div>
              )}
            </div>

            {!forgotMode ? (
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

                <div className={styles.forgotPassword}>
                  <button
                    type="button"
                    className={styles.forgotPasswordButton}
                    onClick={() => setForgotMode(true)}
                  >
                    Forgot password?
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleForgotSubmit} className={styles.form} noValidate={false}>
                {step === 'email' && (
                  <div className={styles.field}>
                    <label htmlFor="email" className={styles.label}>
                      Enter your email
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
                )}

                {step === 'otp' && (
                  <div className={styles.field}>
                    <label htmlFor="otp" className={styles.label}>
                      Enter the OTP
                    </label>
                    <div className={styles.inputWrap}>
                      <LockRoundedIcon className={styles.inputIcon} />
                      <input
                        id="otp"
                        name="otp"
                        type="text"
                        required
                        placeholder="123456"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        aria-invalid={Boolean(error)}
                        className={styles.input}
                      />
                    </div>
                  </div>
                )}

                {step === 'password' && (
                  <>
                    <div className={styles.field}>
                      <label htmlFor="newPassword" className={styles.label}>
                        New password
                      </label>
                      <div className={styles.inputWrap}>
                        <LockRoundedIcon className={styles.inputIcon} />
                        <input
                          id="newPassword"
                          name="newPassword"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          required
                          placeholder="Enter a new password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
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

                    <div className={styles.field}>
                      <label htmlFor="confirmPassword" className={styles.label}>
                        Confirm password
                      </label>
                      <div className={styles.inputWrap}>
                        <LockRoundedIcon className={styles.inputIcon} />
                        <input
                          id="confirmPassword"
                          name="confirmPassword"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          required
                          placeholder="Confirm your new password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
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
                  </>
                )}

                <button type="submit" className={styles.submit} disabled={loading}>
                  {loading && <span className={styles.spinner} aria-hidden="true" />}
                  {loading ? 'Processing…' : step === 'email' ? 'Send OTP' : step === 'otp' ? 'Verify OTP' : 'Reset password'}
                </button>

                {step !== 'email' && (
                  <div className={styles.backToLogin}>
                    <button
                      type="button"
                      className={styles.backToLoginButton}
                      onClick={() => {
                        setForgotMode(false);
                        setStep('email');
                        setEmail('');
                        setOtp('');
                        setNewPassword('');
                        setConfirmPassword('');
                        setError('');
                        setSuccess('');
                      }}
                    >
                      Back to login
                    </button>
                  </div>
                )}
              </form>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
