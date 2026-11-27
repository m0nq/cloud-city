import { ReactNode, SyntheticEvent, useState } from 'react';

import styles from './sign-up.module.css';

const PARTIFUL_PROFILE_URL = 'https://partiful.com/u/DP5LUHhnO6h071bspIY6';

type SignupRelationshipProps = {
    children: ReactNode;
};

export const SignupRelationship = ({ children }: SignupRelationshipProps) => {
    const [hasOpenedEmail, setHasOpenedEmail] = useState(false);

    const handleToggle = (event: SyntheticEvent<HTMLDetailsElement>) => {
        if (event.currentTarget.open) {
            setHasOpenedEmail(true);
        }
    };

    return (
        <section className={styles.relationship} aria-labelledby="join-title">
            <svg className={styles.geometry} viewBox="0 0 300 42" aria-hidden="true">
                <g stroke="currentColor" fill="none" strokeWidth="0.8">
                    <path d="M8 35H112L150 3L188 35H292" />
                    <path d="M39 28H115L150 0L185 28H261" />
                    <path d="M125 35L150 14L175 35Z" />
                </g>
            </svg>
            <h2 className={styles.h2} id="join-title">Join Us!</h2>
            <p className={styles.intro}>Discover what&apos;s next for Cloud City.</p>
            <div className={styles.actions}>
                <a className={styles.partiful} href={PARTIFUL_PROFILE_URL}>
                    <span className={styles.label}>Follow on Partiful</span>
                    <span className={styles.optics} aria-hidden="true">
                        <svg className={styles.arrow} viewBox="0 0 24 24" aria-hidden="true">
                            <path
                                d="M6 18L18 6M7 6h11v11"
                                stroke="currentColor"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                fill="none" />
                        </svg>
                        <span className={styles.glint}>
                            <svg viewBox="0 0 20 20" aria-hidden="true">
                                <path d="M10 0L12 8L20 10L12 12L10 20L8 12L0 10L8 8Z" />
                            </svg>
                        </span>
                    </span>
                </a>
                <details className={styles.email} onToggle={handleToggle}>
                    <summary className={styles.emailSummary}>Prefer email updates?</summary>
                    {hasOpenedEmail && <div className={styles.emailPanel}>{children}</div>}
                </details>
            </div>
        </section>
    );
};
