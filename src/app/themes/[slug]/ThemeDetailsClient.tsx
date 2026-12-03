'use client';

import React, { use } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ShowcaseNavbar } from '@/components/marketing/ShowcaseNavbar';
import { FooterSection } from '@/components/marketing/home/FooterSection/FooterSection';
import { getThemeDefinition } from '@/themes/registry';
import { MarketingBreadcrumb } from '@/components/marketing/MarketingBreadcrumb';
import styles from './ThemeDetail.module.css';

const SLUG_ALIASES: Record<string, string> = {
    panda: 'panda-theme',
    barbie: 'barbie-theme',
    princess: 'barbie-theme',
};

export function ThemeDetailsClient({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = use(params);
    const theme = getThemeDefinition(SLUG_ALIASES[slug] || slug);

    if (!theme) notFound();

    const isPrincess = /barbie|princess/i.test(theme.slug);
    const variant = isPrincess ? 'princess' : 'panda';
    const openCheckout = () => {
        window.sessionStorage.setItem('checkoutThemeSlug', theme.slug);
    };

    const checkoutUrl = '/checkout';

    return (
        <main className={styles.page} data-variant={variant}>
            <ShowcaseNavbar />


            {/* ───────── Hero ───────── */}
            <section className={styles.hero}>
                <MarketingBreadcrumb
                    items={[{ label: 'Home', href: '/' }, { label: 'Birthday Themes', href: '/theme' }, { label: theme.name }]}
                    backHref="/theme"
                    backLabel="Back to Themes"
                />
                {/* decorative layer */}
                <span className={`${styles.ring} ${styles.ringTop}`} aria-hidden="true" />
                <span className={`${styles.ring} ${styles.ringBottom}`} aria-hidden="true" />
                <span className={`${styles.float} ${styles.floatStar}`} aria-hidden="true">★</span>
                <span className={`${styles.float} ${styles.floatHeart}`} aria-hidden="true">♥</span>
                <span className={`${styles.float} ${styles.floatNote}`} aria-hidden="true">♪</span>
                <span className={`${styles.float} ${styles.floatSpark}`} aria-hidden="true">✦</span>

                <div className={styles.container}>

                    <div className={styles.heroGrid}>
                        {/* Details */}
                        <div className={styles.details}>
                            <span className={styles.collection}>
                                <span aria-hidden="true">✦</span>
                                {isPrincess ? 'Royal fairytale collection' : 'Panda celebration collection'}
                            </span>

                            <h1 className={styles.title}>{theme.name}</h1>
                            <p className={styles.tagline}>{theme.tagline}</p>
                            <p className={styles.description}>{theme.description}</p>

                            <div className={styles.priceRow}>
                                <span className={styles.price}>${theme.priceUsd} <span className={styles.currency}>USD</span></span>
                                <span className={styles.slash} aria-hidden="true">/</span>
                                <span className={styles.inr}>₹{theme.priceInr.toLocaleString('en-IN')} <span className={styles.currency}>INR</span></span>
                                <span className={styles.oneTime}>One-time</span>
                            </div>

                            <div className={styles.actions}>
                                <Link href={`/preview/${theme.slug}`} className={`${styles.action} ${styles.previewAction}`}>
                                    Live preview
                                </Link>
                                <Link href={checkoutUrl} className={`${styles.action} ${styles.getNow}`} onClick={openCheckout}>
                                    Get now <span aria-hidden="true">→</span>
                                </Link>
                            </div>

                            <p className={styles.secure}>
                                <span aria-hidden="true">🔒</span> Secure checkout · Instant activation link
                            </p>
                        </div>

                        {/* Browser-style preview */}
                        <div className={styles.previewStage}>
                            <div className={styles.previewBack} aria-hidden="true" />

                            <div className={styles.browser}>
                                <div className={styles.browserBar}>
                                    <span className={styles.dots} aria-hidden="true">
                                        <i />
                                        <i />
                                        <i />
                                    </span>
                                    <span className={styles.url}>yourparty.site/{theme.slug}</span>
                                </div>

                                <div className={styles.browserBody}>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={theme.previewImage}
                                        alt={`${theme.name} preview`}
                                        className={styles.preview}
                                    />
                                </div>
                            </div>

                            <span className={`${styles.chip} ${styles.chipTop}`}>
                                <span aria-hidden="true">♥</span> Live theme preview
                            </span>
                            <span className={`${styles.chip} ${styles.chipBottom}`}>
                                <span aria-hidden="true">★</span> Looks great!
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            {/* ───────── Content ───────── */}
            <section className={styles.contentSection}>
                <div className={styles.container}>
                    <div className={styles.content}>
                        <div className={styles.featuresCard}>
                            <h2 className={styles.sectionHeading}>Everything included</h2>
                            <p className={styles.sectionIntro}>
                                Thoughtful details for a complete birthday experience.
                            </p>

                            <div className={styles.featureGrid}>
                                {theme.features.map((feature) => (
                                    <div className={styles.feature} key={feature}>
                                        <span className={styles.featureMark} aria-hidden="true">✓</span>
                                        <span>{feature}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <aside className={styles.customizeCard}>
                            <h2 className={styles.customizeTitle}>Make it yours</h2>
                            <p className={styles.customizeText}>
                                Add the birthday star, event details, photos, music, and your favorite memories.
                            </p>

                            <ol className={styles.steps}>
                                {theme.sections.map((section, index) => (
                                    <li className={styles.step} key={section.id}>
                                        <span className={styles.stepNum} aria-hidden="true">{index + 1}</span>
                                        <span className={styles.stepText}>
                                            <strong>{section.title}</strong>
                                            {section.description && <span>{section.description}</span>}
                                        </span>
                                    </li>
                                ))}
                            </ol>

                            <Link href={checkoutUrl} className={styles.customizeAction} onClick={openCheckout}>
                                Get this theme <span aria-hidden="true">→</span>
                            </Link>
                        </aside>
                    </div>
                </div>
            </section>

            <FooterSection />
        </main>
    );
}