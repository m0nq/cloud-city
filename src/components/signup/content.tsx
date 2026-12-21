import styles from './sign-up.module.css';

export const Content = () => {
    return (
        <>
            <div className={styles.contentContainer}>
                <p className={styles.paragraph}>
                    Sign up to receive Cloud City updates about future events. We&apos;ll email you to confirm.
                    Unsubscribe at any time.
                </p>
                <p className={styles.subparagraph}>
                    We never share your email or any other information about you to anyone – ever.
                </p>
                <a className={styles.privacyLink} href="https://www.cloudcityfestival.com/privacy-policy">
                    Privacy Policy
                </a>
            </div>
        </>
    );
};
