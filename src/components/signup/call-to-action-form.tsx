import { ChangeEvent } from 'react';
import { useState } from 'react';
import { useRef } from 'react';
import { memo } from 'react';
import { useFormik } from 'formik';

import styles from './sign-up.module.css';
import { Button } from '@components/utils/button';
import { FormValues } from '@data-types/types';
import { subscribeMember } from '@utils/api/mailer-actions';
import { ErrorMessage } from '@components/utils/error-message';
import { isProduction } from '@utils/analytics-config';
import { isValidNewsletterName } from '@utils/newsletter-signup-validation';

const initialValues: FormValues = {
    email: '',
    firstName: '',
    lastName: '',
    other: ''
};

const validate = (values: FormValues): FormValues => {
    const errors = {} as FormValues;
    if (!values.firstName.trim()) {
        errors.firstName = 'Gotta name...?';
    } else if (!isValidNewsletterName(values.firstName.trim())) {
        errors.firstName = 'Only letters, spaces, apostrophes, or hyphens please';
    }

    if (values.lastName.trim() && !isValidNewsletterName(values.lastName.trim())) {
        errors.lastName = 'Only letters, spaces, apostrophes, or hyphens please';
    }

    if (!values.email) {
        errors.email = "We'll need a valid email";
    } else if (
        !values.email.match(
            /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/
        )
    ) {
        errors.email = "That email doesn't look quite right...";
    }

    if (values.other) {
        errors.other = "You shouldn't be here...";
    }

    return errors;
};

const MemoizedInput = memo(
    ({
        id,
        name,
        type = 'text',
        placeholder,
        value,
        onChange,
        className,
        label,
        error,
        required = false,
        ariaRequired = false,
        ariaDescribedBy
    }: {
        id: string;
        name: string;
        type?: string;
        placeholder: string;
        value: string;
        onChange: (e: ChangeEvent<HTMLInputElement>) => void;
        className: string;
        label: string;
        error?: string;
        required?: boolean;
        ariaRequired?: boolean;
        ariaDescribedBy?: string;
    }) => (
        <>
            <label className={styles.label} htmlFor={id}>
                {label}
            </label>
            <input
                type={type}
                id={id}
                onChange={onChange}
                name={name}
                className={className}
                placeholder={placeholder}
                value={value}
                required={required}
                aria-required={ariaRequired || undefined}
                aria-invalid={Boolean(error)}
                aria-describedby={ariaDescribedBy || (error ? `${id}-error` : undefined)}
            />
            {error && <ErrorMessage id={`${id}-error`} message={error} role="alert" />}
        </>
    )
);

MemoizedInput.displayName = 'MemoizedInput';

const CallToActionForm = memo(() => {
    const submissionInFlight = useRef<Promise<void> | null>(null);
    const [state, setState] = useState({
        success: false,
        error: false,
        message: ''
    });

    const { isSubmitting, errors, handleChange, handleSubmit, values } = useFormik({
        initialValues,
        validate,
        validateOnBlur: true,
        validateOnChange: true,
        onSubmit: async values => {
            if (submissionInFlight.current) {
                return submissionInFlight.current;
            }

            const request = (async () => {
                const result = await subscribeMember(values);
                const { ok } = result;
                const message =
                    'outcome' in result && result.outcome === 'unknown'
                        ? "We couldn't confirm whether your request was received. Please wait before trying again."
                        : "That didn't work for some reason. Try again.";

                // Track form submission
                if (isProduction && window.gtag) {
                    window.gtag('event', 'form_submission', {
                        event_category: 'engagement',
                        event_label: ok ? 'success' : 'error'
                    });
                }

                setState({
                    success: ok,
                    error: !ok,
                    message: ok ? 'Sign up was a success' : message
                });
            })();

            submissionInFlight.current = request;
            try {
                await request;
            } finally {
                submissionInFlight.current = null;
            }
        }
    });

    return (
        <div className={styles.formContainer}>
            {state?.success ? (
                <div className={styles.message} role="status" aria-live="polite">
                    <p>
                        Check your email to confirm your subscription (double check your spam and filters if you
                        don&apos;t see it right away). 💖
                    </p>
                </div>
            ) : (
                <form
                    className={styles.form}
                    onSubmit={handleSubmit}
                    noValidate
                    aria-describedby={state.error ? 'signup-form-error' : undefined}>
                    <MemoizedInput
                        id="firstName"
                        name="firstName"
                        placeholder="First name"
                        value={values.firstName}
                        onChange={handleChange}
                        className={styles.input}
                        label="First Name"
                        error={errors.firstName}
                        required
                        ariaRequired
                        ariaDescribedBy={errors.firstName ? 'firstName-error' : undefined}
                    />
                    <MemoizedInput
                        id="lastName"
                        name="lastName"
                        placeholder="Last name"
                        value={values.lastName}
                        onChange={handleChange}
                        className={styles.input}
                        label="Last Name (Optional)"
                        error={errors.lastName}
                    />
                    <MemoizedInput
                        id="email"
                        name="email"
                        placeholder="email@address.com"
                        value={values.email}
                        onChange={handleChange}
                        className={styles.input}
                        label="Email"
                        error={errors.email}
                        required
                        ariaRequired
                        ariaDescribedBy={errors.email ? 'email-error' : undefined}
                    />
                    <input
                        type="text"
                        placeholder="Other"
                        className={styles.honeyPot}
                        onChange={handleChange}
                        name="other"
                    />
                    {state.error && <ErrorMessage id="signup-form-error" message={state.message} role="alert" />}
                    <Button isPending={isSubmitting} className={styles.submitButton} type="submit" />
                </form>
            )}
        </div>
    );
});

CallToActionForm.displayName = 'CallToActionForm';

export default CallToActionForm;
