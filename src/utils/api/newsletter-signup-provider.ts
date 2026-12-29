import MailerLite, { CreateOrUpdateSubscriberParams } from '@mailerlite/mailerlite-nodejs';

import { FormValues } from '@data-types/types';
import { isValidNewsletterName } from '@utils/newsletter-signup-validation';

const MAILERLITE_SIGNUP_GROUP_ID = '125237533318579422';
export const BREVO_DOI_ENDPOINT = 'https://api.brevo.com/v3/contacts/doubleOptinConfirmation';
export const BREVO_APPROVED_REDIRECT_URL = 'https://www.cloudcityfestival.com/newsletter/confirmation';
const BREVO_REQUEST_TIMEOUT_MS = 5_000;
const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 320;
const EMAIL_PATTERN = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

type SignupEnvironment = Record<string, string | undefined>;

const readSyntheticMailerLiteBasePath = (env: SignupEnvironment): string | undefined => {
    const basePath = env.CC_SYNTHETIC_MAILERLITE_BASE_PATH?.trim();
    if (!basePath) {
        return undefined;
    }

    if (env.CC_SYNTHETIC_PROVIDER_MODE?.trim() !== '1') {
        throw new Error('Invalid synthetic signup transport configuration.');
    }

    let parsedBasePath: URL;
    try {
        parsedBasePath = new URL(basePath);
    } catch {
        throw new Error('Invalid synthetic signup transport configuration.');
    }

    if (
        parsedBasePath.protocol !== 'http:' ||
        !['127.0.0.1', 'localhost'].includes(parsedBasePath.hostname) ||
        parsedBasePath.username ||
        parsedBasePath.password ||
        parsedBasePath.pathname !== '/' ||
        parsedBasePath.search ||
        parsedBasePath.hash
    ) {
        throw new Error('Invalid synthetic signup transport configuration.');
    }

    return parsedBasePath.origin;
};

type BrevoSignupConfig = {
    apiKey: string;
    listId: number;
    templateId: number;
    redirectUrl: string;
};

type NewsletterSignupProviderOptions = {
    env?: SignupEnvironment;
    fetchImpl?: typeof fetch;
};

export type NewsletterSignupProvider = {
    subscribe: (values: FormValues) => Promise<void>;
};

export class NewsletterSignupOutcomeUnknownError extends Error {
    constructor() {
        super('Newsletter signup outcome is unknown.');
        this.name = 'NewsletterSignupOutcomeUnknownError';
    }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

const readOptionalRequestString = (record: Record<string, unknown>, name: string): string | null => {
    if (!(name in record) || record[name] === undefined) {
        return '';
    }

    return typeof record[name] === 'string' ? record[name].trim() : null;
};

const readRequiredEnvironmentValue = (env: SignupEnvironment, name: string): string => {
    const value = env[name]?.trim();
    if (!value) {
        throw new Error(`Missing required signup configuration: ${name}`);
    }

    return value;
};

const readPositiveIntegerEnvironmentValue = (env: SignupEnvironment, name: string): number => {
    const value = readRequiredEnvironmentValue(env, name);
    if (!/^[1-9]\d*$/.test(value)) {
        throw new Error(`Invalid signup configuration: ${name}`);
    }

    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed) || parsed < 1) {
        throw new Error(`Invalid signup configuration: ${name}`);
    }

    return parsed;
};

const readBrevoSignupConfig = (env: SignupEnvironment): BrevoSignupConfig => {
    const redirectUrl = readRequiredEnvironmentValue(env, 'CC_BREVO_DOI_REDIRECT_URL');
    let parsedRedirectUrl: URL;
    try {
        parsedRedirectUrl = new URL(redirectUrl);
    } catch {
        throw new Error('Invalid signup configuration: CC_BREVO_DOI_REDIRECT_URL');
    }

    if (
        parsedRedirectUrl.protocol !== 'https:' ||
        parsedRedirectUrl.username ||
        parsedRedirectUrl.password ||
        parsedRedirectUrl.hash ||
        redirectUrl.includes('#') ||
        redirectUrl !== BREVO_APPROVED_REDIRECT_URL
    ) {
        throw new Error('Invalid signup configuration: CC_BREVO_DOI_REDIRECT_URL');
    }

    return {
        apiKey: readRequiredEnvironmentValue(env, 'CC_BREVO_API_KEY'),
        listId: readPositiveIntegerEnvironmentValue(env, 'CC_BREVO_SIGNUP_LIST_ID'),
        templateId: readPositiveIntegerEnvironmentValue(env, 'CC_BREVO_DOI_TEMPLATE_ID'),
        redirectUrl: parsedRedirectUrl.toString()
    };
};

export const normalizeNewsletterSignupValues = (value: unknown): FormValues | null => {
    if (!isRecord(value)) {
        return null;
    }

    if (typeof value.email !== 'string') {
        return null;
    }

    const firstName = readOptionalRequestString(value, 'firstName');
    const legacyLastName = readOptionalRequestString(value, 'lastName');
    const other = readOptionalRequestString(value, 'other');
    if (firstName === null || legacyLastName === null || other === null) {
        return null;
    }

    const normalized = {
        firstName,
        email: value.email.trim(),
        other
    };

    if (
        normalized.other ||
        normalized.firstName.length > MAX_NAME_LENGTH ||
        normalized.email.length > MAX_EMAIL_LENGTH ||
        (normalized.firstName.length > 0 && !isValidNewsletterName(normalized.firstName)) ||
        !EMAIL_PATTERN.test(normalized.email)
    ) {
        return null;
    }

    return normalized;
};

const buildBrevoDoiPayload = (values: FormValues, config: BrevoSignupConfig) => {
    const attributes = values.firstName ? { FIRSTNAME: values.firstName } : undefined;

    return {
        email: values.email,
        includeListIds: [config.listId],
        redirectionUrl: config.redirectUrl,
        templateId: config.templateId,
        ...(attributes ? { attributes } : {})
    };
};

const createBrevoNewsletterSignupProvider = ({
    config,
    fetchImpl
}: {
    config: BrevoSignupConfig;
    fetchImpl?: typeof fetch;
}): NewsletterSignupProvider => {
    if (!fetchImpl) {
        throw new Error('Brevo signup transport is not configured.');
    }

    return {
        subscribe: async values => {
            let response: Response;
            try {
                response = await fetchImpl(BREVO_DOI_ENDPOINT, {
                    method: 'POST',
                    headers: {
                        accept: 'application/json',
                        'content-type': 'application/json',
                        'api-key': config.apiKey
                    },
                    body: JSON.stringify(buildBrevoDoiPayload(values, config)),
                    redirect: 'error',
                    cache: 'no-store',
                    signal: AbortSignal.timeout(BREVO_REQUEST_TIMEOUT_MS)
                });
            } catch {
                throw new NewsletterSignupOutcomeUnknownError();
            }

            if (response.status === 201) {
                return;
            }

            if (
                (response.status >= 200 && response.status < 300) ||
                (response.status >= 300 && response.status < 400) ||
                response.status === 429 ||
                response.status >= 500
            ) {
                throw new NewsletterSignupOutcomeUnknownError();
            }

            throw new Error('Newsletter provider rejected the signup request.');
        }
    };
};

export const createMailerLiteNewsletterSignupProvider = (
    env: SignupEnvironment = process.env
): NewsletterSignupProvider => {
    const syntheticBasePath = readSyntheticMailerLiteBasePath(env);
    const mailerlite = new MailerLite({
        api_key: env.CC_API_KEY || '',
        ...(syntheticBasePath ? { base_path: syntheticBasePath } : {})
    });

    return {
        subscribe: async ({ firstName, email }) => {
            const params = {
                email,
                ...(firstName ? { fields: { name: firstName } } : {}),
                groups: [MAILERLITE_SIGNUP_GROUP_ID],
                status: 'unconfirmed'
            } as CreateOrUpdateSubscriberParams;

            await mailerlite.subscribers.createOrUpdate(params);
        }
    };
};

export const createNewsletterSignupProvider = ({
    env = process.env,
    fetchImpl
}: NewsletterSignupProviderOptions = {}): NewsletterSignupProvider => {
    const provider = env.CC_SIGNUP_PROVIDER === undefined ? 'mailerlite' : env.CC_SIGNUP_PROVIDER.trim().toLowerCase();

    if (provider === 'mailerlite') {
        return createMailerLiteNewsletterSignupProvider(env);
    }

    if (provider === 'brevo') {
        return createBrevoNewsletterSignupProvider({
            config: readBrevoSignupConfig(env),
            fetchImpl
        });
    }

    throw new Error('Unsupported newsletter signup provider.');
};
