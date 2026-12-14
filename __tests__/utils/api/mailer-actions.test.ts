const ORIGINAL_ENV = process.env;
const ORIGINAL_FETCH = global.fetch;

const loadMailerActionsModule = async (envOverrides: Record<string, string> = {}) => {
    jest.resetModules();

    const testEnv = { ...ORIGINAL_ENV };
    for (const name of [
        'CC_SIGNUP_PROVIDER',
        'CC_BREVO_API_KEY',
        'CC_BREVO_SIGNUP_LIST_ID',
        'CC_BREVO_DOI_TEMPLATE_ID',
        'CC_BREVO_DOI_REDIRECT_URL'
    ]) {
        delete testEnv[name];
    }
    process.env = { ...testEnv, ...envOverrides };

    const mockCreateOrUpdate = jest.fn();
    const mockMailerLiteCtor = jest.fn().mockImplementation(() => ({
        subscribers: {
            createOrUpdate: mockCreateOrUpdate
        }
    }));

    jest.doMock('@mailerlite/mailerlite-nodejs', () => ({
        __esModule: true,
        default: mockMailerLiteCtor
    }));

    const mailerActionsModule = await import('@/utils/api/mailer-actions');
    const providerModule = await import('@/utils/api/newsletter-signup-provider');

    return {
        subscribeMember: mailerActionsModule.subscribeMember,
        createNewsletterSignupProvider: providerModule.createNewsletterSignupProvider,
        mockCreateOrUpdate,
        mockMailerLiteCtor
    };
};

const validValues = {
    firstName: 'Ada',
    lastName: 'Lovelace',
    email: 'ada@example.com',
    other: ''
};

describe('mailer-actions', () => {
    afterEach(() => {
        jest.clearAllMocks();
        jest.restoreAllMocks();
        global.fetch = ORIGINAL_FETCH;
        process.env = { ...ORIGINAL_ENV };
    });

    afterAll(() => {
        process.env = ORIGINAL_ENV;
    });

    it('initializes MailerLite with CC_API_KEY', async () => {
        const { subscribeMember, mockMailerLiteCtor } = await loadMailerActionsModule({ CC_API_KEY: 'test-api-key' });

        await subscribeMember(validValues);

        expect(mockMailerLiteCtor).toHaveBeenCalledWith({ api_key: 'test-api-key' });
    });

    it('falls back to empty API key when CC_API_KEY is missing', async () => {
        const { subscribeMember, mockMailerLiteCtor } = await loadMailerActionsModule({ CC_API_KEY: '' });

        await subscribeMember(validValues);

        expect(mockMailerLiteCtor).toHaveBeenCalledWith({ api_key: '' });
    });

    it('subscribeMember sends trimmed MailerLite payload and returns ok=true when API succeeds', async () => {
        const { subscribeMember, mockCreateOrUpdate } = await loadMailerActionsModule({ CC_API_KEY: 'another-key' });
        mockCreateOrUpdate.mockResolvedValueOnce({ data: { id: 'subscriber-1' } });

        const result = await subscribeMember({
            firstName: '  Ada  ',
            lastName: '  Lovelace  ',
            email: '  ada@example.com  ',
            other: ''
        });

        expect(mockCreateOrUpdate).toHaveBeenCalledWith({
            email: 'ada@example.com',
            fields: {
                name: 'Ada',
                last_name: 'Lovelace'
            },
            groups: ['125237533318579422'],
            status: 'unconfirmed'
        });
        expect(result).toEqual({ ok: true });
    });

    it('rejects malformed direct server-action input before provider construction', async () => {
        const { subscribeMember, mockMailerLiteCtor } = await loadMailerActionsModule({ CC_API_KEY: 'another-key' });

        const result = await subscribeMember({
            ...validValues,
            other: 'bot-input'
        });

        expect(result).toEqual({ ok: false });
        expect(mockMailerLiteCtor).not.toHaveBeenCalled();
    });

    it.each([
        ['a non-record value', null],
        ['a non-string field', { ...validValues, email: 42 }],
        ['a missing required field', { ...validValues, firstName: undefined }],
        ['an over-length first name', { ...validValues, firstName: 'A'.repeat(101) }],
        ['an over-length email', { ...validValues, email: 'a'.repeat(321) }],
        ['an invalid server-side name', { ...validValues, firstName: 'Ada1' }],
        ['an invalid server-side email', { ...validValues, email: 'ada@' }]
    ])('rejects %s before provider construction', async (_label, values) => {
        const { subscribeMember, mockMailerLiteCtor } = await loadMailerActionsModule({ CC_API_KEY: 'another-key' });

        const result = await subscribeMember(values);

        expect(result).toEqual({ ok: false });
        expect(mockMailerLiteCtor).not.toHaveBeenCalled();
    });

    it('accepts inclusive Unicode names through the server normalizer', async () => {
        const { subscribeMember, mockCreateOrUpdate } = await loadMailerActionsModule({ CC_API_KEY: 'another-key' });
        mockCreateOrUpdate.mockResolvedValueOnce({ data: { id: 'subscriber-2' } });

        const result = await subscribeMember({
            firstName: 'Élodie',
            lastName: 'O’Connor',
            email: 'elodie@example.com',
            other: ''
        });

        expect(result).toEqual({ ok: true });
        expect(mockCreateOrUpdate).toHaveBeenCalledWith(
            expect.objectContaining({
                fields: {
                    name: 'Élodie',
                    last_name: 'O’Connor'
                }
            })
        );
    });

    it('fails closed for an unsupported provider without falling back', async () => {
        const fetchMock = jest.fn();
        global.fetch = fetchMock as unknown as typeof fetch;
        const { subscribeMember, mockMailerLiteCtor } = await loadMailerActionsModule({
            CC_SIGNUP_PROVIDER: 'unsupported',
            CC_API_KEY: 'another-key'
        });

        const result = await subscribeMember(validValues);

        expect(result).toEqual({ ok: false });
        expect(mockMailerLiteCtor).not.toHaveBeenCalled();
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('keeps MailerLite as the default when Brevo-shaped values are present without a selector', async () => {
        const fetchMock = jest.fn();
        global.fetch = fetchMock as unknown as typeof fetch;
        const { subscribeMember, mockMailerLiteCtor } = await loadMailerActionsModule({
            CC_API_KEY: 'another-key',
            CC_BREVO_API_KEY: 'synthetic-brevo-key',
            CC_BREVO_SIGNUP_LIST_ID: '42',
            CC_BREVO_DOI_TEMPLATE_ID: '7',
            CC_BREVO_DOI_REDIRECT_URL: 'https://example.invalid/confirmed'
        });

        const result = await subscribeMember(validValues);

        expect(result).toEqual({ ok: true });
        expect(mockMailerLiteCtor).toHaveBeenCalledWith({ api_key: 'another-key' });
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('fails closed for partial Brevo configuration without transport', async () => {
        const fetchMock = jest.fn();
        global.fetch = fetchMock as unknown as typeof fetch;
        const { subscribeMember, mockMailerLiteCtor } = await loadMailerActionsModule({
            CC_SIGNUP_PROVIDER: 'brevo',
            CC_BREVO_API_KEY: 'synthetic-brevo-key',
            CC_BREVO_SIGNUP_LIST_ID: '42'
        });

        const result = await subscribeMember(validValues);

        expect(result).toEqual({ ok: false });
        expect(mockMailerLiteCtor).not.toHaveBeenCalled();
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it.each([
        ['empty provider selector', { CC_SIGNUP_PROVIDER: '' }],
        [
            'empty Brevo API key',
            {
                CC_SIGNUP_PROVIDER: 'brevo',
                CC_BREVO_API_KEY: '',
                CC_BREVO_SIGNUP_LIST_ID: '42',
                CC_BREVO_DOI_TEMPLATE_ID: '7',
                CC_BREVO_DOI_REDIRECT_URL: 'https://example.invalid/confirmed'
            }
        ],
        [
            'invalid Brevo list ID',
            {
                CC_SIGNUP_PROVIDER: 'brevo',
                CC_BREVO_API_KEY: 'synthetic-brevo-key',
                CC_BREVO_SIGNUP_LIST_ID: '0',
                CC_BREVO_DOI_TEMPLATE_ID: '7',
                CC_BREVO_DOI_REDIRECT_URL: 'https://example.invalid/confirmed'
            }
        ],
        [
            'invalid Brevo template ID',
            {
                CC_SIGNUP_PROVIDER: 'brevo',
                CC_BREVO_API_KEY: 'synthetic-brevo-key',
                CC_BREVO_SIGNUP_LIST_ID: '42',
                CC_BREVO_DOI_TEMPLATE_ID: '7.5',
                CC_BREVO_DOI_REDIRECT_URL: 'https://example.invalid/confirmed'
            }
        ],
        [
            'invalid Brevo redirect URL',
            {
                CC_SIGNUP_PROVIDER: 'brevo',
                CC_BREVO_API_KEY: 'synthetic-brevo-key',
                CC_BREVO_SIGNUP_LIST_ID: '42',
                CC_BREVO_DOI_TEMPLATE_ID: '7',
                CC_BREVO_DOI_REDIRECT_URL: 'javascript:alert(1)'
            }
        ],
        [
            'non-HTTPS Brevo redirect URL',
            {
                CC_SIGNUP_PROVIDER: 'brevo',
                CC_BREVO_API_KEY: 'synthetic-brevo-key',
                CC_BREVO_SIGNUP_LIST_ID: '42',
                CC_BREVO_DOI_TEMPLATE_ID: '7',
                CC_BREVO_DOI_REDIRECT_URL: 'http://example.invalid/confirmed'
            }
        ],
        [
            'credential-bearing Brevo redirect URL',
            {
                CC_SIGNUP_PROVIDER: 'brevo',
                CC_BREVO_API_KEY: 'synthetic-brevo-key',
                CC_BREVO_SIGNUP_LIST_ID: '42',
                CC_BREVO_DOI_TEMPLATE_ID: '7',
                CC_BREVO_DOI_REDIRECT_URL: 'https://user:password@example.invalid/confirmed'
            }
        ],
        [
            'fragment-bearing Brevo redirect URL',
            {
                CC_SIGNUP_PROVIDER: 'brevo',
                CC_BREVO_API_KEY: 'synthetic-brevo-key',
                CC_BREVO_SIGNUP_LIST_ID: '42',
                CC_BREVO_DOI_TEMPLATE_ID: '7',
                CC_BREVO_DOI_REDIRECT_URL: 'https://example.invalid/confirmed#fragment'
            }
        ],
        [
            'empty-fragment Brevo redirect URL',
            {
                CC_SIGNUP_PROVIDER: 'brevo',
                CC_BREVO_API_KEY: 'synthetic-brevo-key',
                CC_BREVO_SIGNUP_LIST_ID: '42',
                CC_BREVO_DOI_TEMPLATE_ID: '7',
                CC_BREVO_DOI_REDIRECT_URL: 'https://example.invalid/confirmed#'
            }
        ]
    ])('fails closed for %s without constructing a provider or transport', async (_label, envOverrides) => {
        const fetchMock = jest.fn();
        global.fetch = fetchMock as unknown as typeof fetch;
        const { subscribeMember, mockMailerLiteCtor } = await loadMailerActionsModule(envOverrides);

        const result = await subscribeMember(validValues);

        expect(result).toEqual({ ok: false });
        expect(mockMailerLiteCtor).not.toHaveBeenCalled();
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('denies Brevo transport from the public action even with complete configuration', async () => {
        const fetchMock = jest.fn();
        global.fetch = fetchMock as unknown as typeof fetch;
        const { subscribeMember, mockMailerLiteCtor } = await loadMailerActionsModule({
            CC_SIGNUP_PROVIDER: 'brevo',
            CC_BREVO_API_KEY: 'dummy-brevo-key',
            CC_BREVO_SIGNUP_LIST_ID: '42',
            CC_BREVO_DOI_TEMPLATE_ID: '7',
            CC_BREVO_DOI_REDIRECT_URL: 'https://example.invalid/confirmed'
        });

        const result = await subscribeMember(validValues);

        expect(result).toEqual({ ok: false });
        expect(mockMailerLiteCtor).not.toHaveBeenCalled();
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('maps a valid Brevo DOI request only through an explicitly injected synthetic transport', async () => {
        const fetchMock = jest.fn().mockResolvedValue({ ok: true, status: 201 });
        const env = {
            CC_SIGNUP_PROVIDER: 'brevo',
            CC_BREVO_API_KEY: 'synthetic-brevo-key',
            CC_BREVO_SIGNUP_LIST_ID: '42',
            CC_BREVO_DOI_TEMPLATE_ID: '7',
            CC_BREVO_DOI_REDIRECT_URL: 'https://example.invalid/confirmed'
        };
        const { createNewsletterSignupProvider, mockMailerLiteCtor } = await loadMailerActionsModule(env);
        const provider = createNewsletterSignupProvider({ env, fetchImpl: fetchMock as unknown as typeof fetch });

        await provider.subscribe({
            firstName: 'Ada',
            lastName: 'Lovelace',
            email: 'ada@example.com',
            other: ''
        });

        expect(mockMailerLiteCtor).not.toHaveBeenCalled();
        expect(fetchMock).toHaveBeenCalledTimes(1);
        const [requestUrl, requestInit] = fetchMock.mock.calls[0] as [string, RequestInit];
        expect(requestUrl).toBe('https://api.brevo.com/v3/contacts/doubleOptinConfirmation');
        expect(requestInit).toMatchObject({
            method: 'POST',
            headers: {
                accept: 'application/json',
                'content-type': 'application/json',
                'api-key': 'synthetic-brevo-key'
            },
            body: JSON.stringify({
                email: 'ada@example.com',
                includeListIds: [42],
                redirectionUrl: 'https://example.invalid/confirmed',
                templateId: 7,
                attributes: {
                    FIRSTNAME: 'Ada',
                    LASTNAME: 'Lovelace'
                }
            }),
            redirect: 'error',
            cache: 'no-store'
        });
        expect(requestInit.signal).toBeTruthy();
    });

    it.each([200, 202, 204])('classifies unexpected successful HTTP %s as ambiguous without retrying', async status => {
        const fetchMock = jest.fn().mockResolvedValue({ ok: true, status });
        const env = {
            CC_SIGNUP_PROVIDER: 'brevo',
            CC_BREVO_API_KEY: 'synthetic-brevo-key',
            CC_BREVO_SIGNUP_LIST_ID: '42',
            CC_BREVO_DOI_TEMPLATE_ID: '7',
            CC_BREVO_DOI_REDIRECT_URL: 'https://example.invalid/confirmed'
        };
        const { createNewsletterSignupProvider } = await loadMailerActionsModule(env);
        const provider = createNewsletterSignupProvider({ env, fetchImpl: fetchMock as unknown as typeof fetch });

        await expect(provider.subscribe(validValues)).rejects.toThrow('Newsletter signup outcome is unknown.');
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it.each([302, 429, 500, 503])('classifies HTTP %s as ambiguous without retrying', async status => {
        const fetchMock = jest.fn().mockResolvedValue({ ok: false, status });
        const env = {
            CC_SIGNUP_PROVIDER: 'brevo',
            CC_BREVO_API_KEY: 'synthetic-brevo-key',
            CC_BREVO_SIGNUP_LIST_ID: '42',
            CC_BREVO_DOI_TEMPLATE_ID: '7',
            CC_BREVO_DOI_REDIRECT_URL: 'https://example.invalid/confirmed'
        };
        const { createNewsletterSignupProvider } = await loadMailerActionsModule(env);
        const provider = createNewsletterSignupProvider({ env, fetchImpl: fetchMock as unknown as typeof fetch });

        await expect(provider.subscribe(validValues)).rejects.toThrow('Newsletter signup outcome is unknown.');
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('classifies a rejected Brevo transport as ambiguous without retrying', async () => {
        const fetchMock = jest.fn().mockRejectedValue(new Error('socket closed'));
        const env = {
            CC_SIGNUP_PROVIDER: 'brevo',
            CC_BREVO_API_KEY: 'synthetic-brevo-key',
            CC_BREVO_SIGNUP_LIST_ID: '42',
            CC_BREVO_DOI_TEMPLATE_ID: '7',
            CC_BREVO_DOI_REDIRECT_URL: 'https://example.invalid/confirmed'
        };
        const { createNewsletterSignupProvider } = await loadMailerActionsModule(env);
        const provider = createNewsletterSignupProvider({ env, fetchImpl: fetchMock as unknown as typeof fetch });

        await expect(provider.subscribe(validValues)).rejects.toThrow('Newsletter signup outcome is unknown.');
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('classifies an aborted Brevo transport as ambiguous without retrying', async () => {
        const fetchMock = jest.fn().mockRejectedValue(new DOMException('The operation was aborted.', 'AbortError'));
        const env = {
            CC_SIGNUP_PROVIDER: 'brevo',
            CC_BREVO_API_KEY: 'synthetic-brevo-key',
            CC_BREVO_SIGNUP_LIST_ID: '42',
            CC_BREVO_DOI_TEMPLATE_ID: '7',
            CC_BREVO_DOI_REDIRECT_URL: 'https://example.invalid/confirmed'
        };
        const { createNewsletterSignupProvider } = await loadMailerActionsModule(env);
        const provider = createNewsletterSignupProvider({ env, fetchImpl: fetchMock as unknown as typeof fetch });

        await expect(provider.subscribe(validValues)).rejects.toThrow('Newsletter signup outcome is unknown.');
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('returns generic failure for provider rejection without retrying or logging raw errors', async () => {
        const fetchMock = jest.fn().mockResolvedValue({ ok: false, status: 400 });
        const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation(() => undefined);
        const env = {
            CC_SIGNUP_PROVIDER: 'brevo',
            CC_BREVO_API_KEY: 'synthetic-brevo-key',
            CC_BREVO_SIGNUP_LIST_ID: '42',
            CC_BREVO_DOI_TEMPLATE_ID: '7',
            CC_BREVO_DOI_REDIRECT_URL: 'https://example.invalid/confirmed'
        };
        const { createNewsletterSignupProvider } = await loadMailerActionsModule(env);
        const provider = createNewsletterSignupProvider({ env, fetchImpl: fetchMock as unknown as typeof fetch });

        await expect(provider.subscribe(validValues)).rejects.toThrow(
            'Newsletter provider rejected the signup request.'
        );

        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(consoleLogSpy).not.toHaveBeenCalled();
    });

    it('returns ok=false when MailerLite rejects without logging raw errors', async () => {
        const { subscribeMember, mockCreateOrUpdate } = await loadMailerActionsModule({ CC_API_KEY: 'another-key' });
        const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation(() => undefined);
        mockCreateOrUpdate.mockRejectedValueOnce(new Error('service-down'));

        const result = await subscribeMember(validValues);

        expect(result).toEqual({ ok: false });
        expect(consoleLogSpy).not.toHaveBeenCalled();
    });
});
