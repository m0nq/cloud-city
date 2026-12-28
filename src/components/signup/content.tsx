import styles from './sign-up.module.css';

export const Content = () => {
    return (
        <>
            <div className={styles.contentContainer}>
                <p className={styles.paragraph}>
                    Sign up to receive Cloud City updates about future events.
                </p>
                <p className={styles.subparagraph}>
                    Look out for an email to confirm your subscription. Unsubscribe at any time.{' '}
                    <a className={styles.privacyLink} href="https://www.cloudcityfestival.com/privacy-policy">
                        Privacy Policy
                    </a>
                </p>
            </div>
        </>
    );
};
