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
    secondaryHref?: string;
    secondaryLabel?: string;
};

export const CONFIRMATION_FIXTURES: Record<ConfirmationFixtureKey, ConfirmationFixture> = {
    confirmed: {
        body: "You'll receive emails about future Cloud City events.",
        heading: 'Confirmed',
        primaryHref: '/',
        primaryLabel: 'Return home'
    },
    unknown: {
        body: "We can't verify your subscription status from this page. Check your inbox first. If you haven't received a confirmation email, you can return to the signup form to try again.",
        heading: 'Email confirmation',
        primaryHref: '/#sign-up',
        primaryLabel: 'Return to signup',
        secondaryHref: '/',
        secondaryLabel: 'Return home'
    },
    invalid: {
        body: 'This link is invalid or has expired. You can return to the signup form to try again.',
        heading: 'Confirmation link unavailable',
        primaryHref: '/#sign-up',
        primaryLabel: 'Return to signup',
        secondaryHref: '/',
        secondaryLabel: 'Return home'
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
    const isInvalid = fixture === 'invalid';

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
                        {isInvalid ? (
                            <>
                                <span className={styles.headingLine}>Confirmation link</span>
                                <span className={styles.headingLine}>unavailable</span>
                            </>
                        ) : (
                            content.heading
                        )}
                    </h1>
                    <p className={styles.body}>{content.body}</p>
                    <div className={styles.actions}>
                        <Link className={styles.primaryLink} href={content.primaryHref}>
                            {content.primaryLabel}
                        </Link>
                        {content.secondaryHref && content.secondaryLabel && (
                            <Link className={styles.secondaryLink} href={content.secondaryHref}>
                                {content.secondaryLabel}
                            </Link>
                        )}
                    </div>
                </div>
            </section>
        </main>
    );
};

export default NewsletterConfirmationStudy;
