// src/utils/api/mailer-actions.ts
'use server';

import {
    createNewsletterSignupProvider,
    NewsletterSignupOutcomeUnknownError,
    normalizeNewsletterSignupValues
} from '@utils/api/newsletter-signup-provider';

export const subscribeMember = async (values: unknown) => {
    const normalizedValues = normalizeNewsletterSignupValues(values);
    if (!normalizedValues) {
        return { ok: false };
    }

    try {
        const newsletterSignupProvider = createNewsletterSignupProvider({
            fetchImpl: process.env.NODE_ENV === 'test' ? undefined : fetch
        });
        await newsletterSignupProvider.subscribe(normalizedValues);
        return { ok: true };
    } catch (error) {
        if (error instanceof NewsletterSignupOutcomeUnknownError) {
            return { ok: false, outcome: 'unknown' as const };
        }

        return { ok: false };
    }
};
