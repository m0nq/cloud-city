'use client';

import Link from 'next/link';
import { ReactNode } from 'react';

import styles from './newsletter-confirmation-study.module.css';

export type ConfirmationFixtureKey = 'confirmed' | 'unknown' | 'invalid';

type ConfirmationFixture = {
    body: string;
    heading: string;
    primaryHref: string;
    primaryLabel: string;
};

export const CONFIRMATION_FIXTURES: Record<ConfirmationFixtureKey, ConfirmationFixture> = {
    confirmed: {
        body: "You're on the list! You'll receive emails about future Cloud City events.",
        heading: 'Confirmed',
        primaryHref: '/',
        primaryLabel: 'Return home'
    },
    unknown: {
        body: "We can't verify your subscription status here. If you've already confirmed your subscription, you don't need to sign up again. Otherwise, check your inbox for a confirmation email.",
        heading: 'Check your inbox',
        primaryHref: '/#sign-up',
        primaryLabel: 'Return to signup'
    },
    invalid: {
        body: 'This confirmation link is invalid or has expired. You can try signing up again.',
        heading: 'Invalid',
        primaryHref: '/#sign-up',
        primaryLabel: 'Return to signup'
    }
};

type NewsletterConfirmationStudyProps = {
    fixture: ConfirmationFixtureKey;
};

const ConfirmationGeometry = (): ReactNode => (
    <div className={styles.geometry} aria-hidden="true">
        <svg className={styles.geometryLine} viewBox="0 0 100 42" preserveAspectRatio="none">
            <g stroke="currentColor" fill="none" strokeWidth="0.8">
                <path d="M0 35H100" />
                <path d="M0 28H100" />
            </g>
        </svg>
        <svg className={styles.geometryPeak} viewBox="112 0 76 42">
            <g stroke="currentColor" fill="none" strokeWidth="0.8">
                <path d="M112 35L150 3L188 35" />
                <path d="M115 28L150 0L185 28" />
                <path d="M125 35L150 14L175 35Z" />
            </g>
        </svg>
        <svg className={styles.geometryLine} viewBox="0 0 100 42" preserveAspectRatio="none">
            <g stroke="currentColor" fill="none" strokeWidth="0.8">
                <path d="M0 35H100" />
                <path d="M0 28H100" />
            </g>
        </svg>
    </div>
);

const NewsletterConfirmationStudy = ({ fixture }: NewsletterConfirmationStudyProps): ReactNode => {
    const content = CONFIRMATION_FIXTURES[fixture];

    return (
        <main
            className={styles.page}
            data-fixture-state={fixture}
            data-motion-duration="3.2s"
            data-study="newsletter-confirmation">
            <section className={styles.confirmation} aria-labelledby="confirmation-heading">
                <div className={styles.atmosphere} aria-hidden="true">
                    <div className={styles.atmosphereGlow} />
                </div>
                <div className={styles.content}>
                    <ConfirmationGeometry />
                    <h1
                        id="confirmation-heading"
                        className={`${styles.heading} ${fixture === 'confirmed' ? styles.confirmedHeading : ''}`}>
                        {content.heading}
                    </h1>
                    <p className={styles.body}>{content.body}</p>
                    <div className={styles.actions}>
                        <Link className={styles.primaryLink} href={content.primaryHref}>
                            {content.primaryLabel}
                        </Link>
                    </div>
                </div>
            </section>
        </main>
    );
};

export default NewsletterConfirmationStudy;
