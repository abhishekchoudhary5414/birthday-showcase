'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import HeadsetMicRoundedIcon from '@mui/icons-material/HeadsetMicRounded';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';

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

/* ---------- MUI icons ---------- */

export function MarketingFloatingWidgets() {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const [name, setName] = useState('');
	const [email, setEmail] = useState('');
	const [countryCode, setCountryCode] = useState('+1');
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
					<HeadsetMicRoundedIcon />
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
						<button
							type="button"
							className={styles.closeBtn}
							onClick={closeDialog}
							aria-label="Close enquiry form"
						>
							<CloseRoundedIcon />
						</button>
					</header>

					{sent ? (
						<div className={styles.success} role="status">
							<span className={styles.successIcon}>
								<CheckRoundedIcon />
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