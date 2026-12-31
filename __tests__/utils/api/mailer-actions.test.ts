/**
 * @jest-environment node
 */

import { createServer, IncomingMessage, ServerResponse } from 'node:http';

const ORIGINAL_ENV = process.env;
const ORIGINAL_FETCH = global.fetch;

type LoopbackHandler = (request: IncomingMessage, response: ServerResponse) => void;

const createLoopbackServer = async (handler: LoopbackHandler) => {
    const server = createServer(handler);
    await new Promise<void>((resolve, reject) => {
        server.once('error', reject);
        server.listen(0, '127.0.0.1', () => resolve());
    });

    const address = server.address();
    if (!address || typeof address === 'string') {
        throw new Error('Loopback server did not expose a TCP address.');
    }

    return {
        url: `http://127.0.0.1:${address.port}`,
        close: async () => {
            server.closeAllConnections();
            await new Promise<void>((resolve, reject) => {
                server.close(error => {
                    if (error) {
                        reject(error);
                        return;
                    }

                    resolve();
                });
            });
        }
    };
};

const loadMailerActionsModule = async (
    envOverrides: Record<string, string> = {},
    nodeEnvironment: 'development' | 'production' | 'test' = 'test'
) => {
    jest.resetModules();

    const testEnv = { ...ORIGINAL_ENV };
    for (const name of [
        'CC_SIGNUP_PROVIDER',
        'CC_BREVO_API_KEY',
        'CC_BREVO_SIGNUP_LIST_ID',
        'CC_BREVO_DOI_TEMPLATE_ID',
        'CC_SYNTHETIC_MAILERLITE_BASE_PATH',
        'CC_SYNTHETIC_PROVIDER_MODE',
        'CC_BREVO_DOI_REDIRECT_URL'
    ]) {
        delete testEnv[name];
    }
    process.env = { ...testEnv, NODE_ENV: nodeEnvironment, ...envOverrides };

    const mockCreateOrUpdate = jest.fn();
    const mockMailerLiteCtor = jest.fn().mockImplementation(() => ({
        subscribers: {
            createOrUpdate: mockCreateOrUpdate,
        },
    }));

    jest.doMock('@mailerlite/mailerlite-nodejs', () => ({
        __esModule: true,
        default: mockMailerLiteCtor,
    }));

    const mailerActionsModule = await import('@/utils/api/mailer-actions');
    const providerModule = await import('@/utils/api/newsletter-signup-provider');

    return {
        subscribeMember: mailerActionsModule.subscribeMember,
        createNewsletterSignupProvider: providerModule.createNewsletterSignupProvider,
        mockCreateOrUpdate,
        mockMailerLiteCtor,
    };
};

const validValues = {
    firstName: 'Ada',
    lastName: 'Lovelace',
    email: 'ada@example.com',
    other: '',
};

const CANONICAL_BREVO_REDIRECT_URL = 'https://www.cloudcityfestival.com/newsletter/confirmation';

const createBrevoEnvironment = (redirectUrl = CANONICAL_BREVO_REDIRECT_URL) => ({
    CC_SIGNUP_PROVIDER: 'brevo',
    CC_BREVO_API_KEY: 'synthetic-brevo-key',
    CC_BREVO_SIGNUP_LIST_ID: '42',
    CC_BREVO_DOI_TEMPLATE_ID: '7',
    CC_BREVO_DOI_REDIRECT_URL: redirectUrl,
});

const inclusiveNameCases = [
    ['precomposed accents', 'Élodie', 'O’Connor'],
    ['straight apostrophes', "D'Angelo", "O'Connor"],
    ['curly apostrophes', 'D’Angelo', 'O’Connor'],
    ['decomposed combining marks', 'Jose\u0301', 'A\u0301lvarez'],
] as const;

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

    it('uses an explicitly configured loopback MailerLite transport for synthetic E2E only', async () => {
        const { subscribeMember, mockMailerLiteCtor, mockCreateOrUpdate } = await loadMailerActionsModule({
            CC_API_KEY: 'synthetic-mailerlite-key',
            CC_SYNTHETIC_MAILERLITE_BASE_PATH: 'http://127.0.0.1:4318',
            CC_SYNTHETIC_PROVIDER_MODE: '1'
        });
        mockCreateOrUpdate.mockResolvedValueOnce({ data: { id: 'synthetic-subscriber' } });

        await subscribeMember(validValues);

        expect(mockMailerLiteCtor).toHaveBeenCalledWith({
            api_key: 'synthetic-mailerlite-key',
            base_path: 'http://127.0.0.1:4318'
        });
    });

    it('rejects a synthetic MailerLite transport without the explicit synthetic-mode marker', async () => {
        const { subscribeMember, mockMailerLiteCtor } = await loadMailerActionsModule({
            CC_SYNTHETIC_MAILERLITE_BASE_PATH: 'http://127.0.0.1:4318'
        });

        const result = await subscribeMember(validValues);

        expect(result).toEqual({ ok: false });
        expect(mockMailerLiteCtor).not.toHaveBeenCalled();
    });

    it('rejects a non-loopback synthetic MailerLite transport before provider construction', async () => {
        const { subscribeMember, mockMailerLiteCtor } = await loadMailerActionsModule({
            CC_SYNTHETIC_MAILERLITE_BASE_PATH: 'https://connect.mailerlite.com',
            CC_SYNTHETIC_PROVIDER_MODE: '1'
        });

        const result = await subscribeMember(validValues);

        expect(result).toEqual({ ok: false });
        expect(mockMailerLiteCtor).not.toHaveBeenCalled();
    });

    it('subscribeMember sends trimmed MailerLite payload and returns ok=true when API succeeds', async () => {
        const { subscribeMember, mockCreateOrUpdate } = await loadMailerActionsModule({ CC_API_KEY: 'another-key' });
        mockCreateOrUpdate.mockResolvedValueOnce({ data: { id: 'subscriber-1' } });

        const result = await subscribeMember({
            firstName: '  Ada  ',
            lastName: '  Lovelace  ',
            email: '  ada@example.com  ',
            other: '',
        });

        expect(mockCreateOrUpdate).toHaveBeenCalledWith({
            email: 'ada@example.com',
            fields: {
                name: 'Ada'
            },
            groups: ['125237533318579422'],
            status: 'unconfirmed',
        });
        expect(result).toEqual({ ok: true });
    });

    it('accepts email-only input without sending name fields to MailerLite', async () => {
        const { subscribeMember, mockCreateOrUpdate } = await loadMailerActionsModule({ CC_API_KEY: 'another-key' });
        mockCreateOrUpdate.mockResolvedValueOnce({ data: { id: 'subscriber-email-only' } });

        const result = await subscribeMember({
            email: '  ada@example.com  ',
            other: ''
        });

        expect(mockCreateOrUpdate).toHaveBeenCalledWith({
            email: 'ada@example.com',
            groups: ['125237533318579422'],
            status: 'unconfirmed'
        });
        expect(result).toEqual({ ok: true });
    });

    it('accepts a legacy last-name property without mapping or replacing it', async () => {
        const { subscribeMember, mockCreateOrUpdate } = await loadMailerActionsModule({ CC_API_KEY: 'another-key' });
        mockCreateOrUpdate.mockResolvedValueOnce({ data: { id: 'subscriber-legacy-name' } });

        await subscribeMember({
            email: 'ada@example.com',
            firstName: '',
            lastName: 'Lovelace',
            other: ''
        });

        expect(mockCreateOrUpdate).toHaveBeenCalledWith({
            email: 'ada@example.com',
            groups: ['125237533318579422'],
            status: 'unconfirmed'
        });
    });

    it('rejects malformed direct server-action input before provider construction', async () => {
        const { subscribeMember, mockMailerLiteCtor } = await loadMailerActionsModule({ CC_API_KEY: 'another-key' });

        const result = await subscribeMember({
            ...validValues,
            other: 'bot-input',
        });

        expect(result).toEqual({ ok: false });
        expect(mockMailerLiteCtor).not.toHaveBeenCalled();
    });

    it.each([
        ['a non-record value', null],
        ['a non-string field', { ...validValues, email: 42 }],
        ['a non-string optional first name', { ...validValues, firstName: 42 }],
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

    it.each(inclusiveNameCases)('accepts %s through the server normalizer', async (_label, firstName, lastName) => {
        const { subscribeMember, mockCreateOrUpdate } = await loadMailerActionsModule({ CC_API_KEY: 'another-key' });
        mockCreateOrUpdate.mockResolvedValueOnce({ data: { id: 'subscriber-2' } });

        const result = await subscribeMember({
            firstName,
            lastName,
            email: 'jose@example.com',
            other: ''
        });

        if (firstName === 'Jose\u0301') {
            expect([...firstName].map(character => character.codePointAt(0))).toEqual([
                0x4a,
                0x6f,
                0x73,
                0x65,
                0x301
            ]);
            expect(firstName).not.toBe(firstName.normalize('NFC'));
        }

        expect(result).toEqual({ ok: true });
        expect(mockCreateOrUpdate).toHaveBeenCalledWith(
            expect.objectContaining({
                fields: {
                    name: firstName
                }
            })
        );
    });

    it('fails closed for an unsupported provider without falling back', async () => {
        const fetchMock = jest.fn();
        global.fetch = fetchMock as unknown as typeof fetch;
        const { subscribeMember, mockMailerLiteCtor } = await loadMailerActionsModule({
            CC_SIGNUP_PROVIDER: 'unsupported',
            CC_API_KEY: 'another-key',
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
            CC_BREVO_DOI_REDIRECT_URL: CANONICAL_BREVO_REDIRECT_URL,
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
            CC_BREVO_SIGNUP_LIST_ID: '42',
        });

        const result = await subscribeMember(validValues);

        expect(result).toEqual({ ok: false });
        expect(mockMailerLiteCtor).not.toHaveBeenCalled();
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it.each([
        ['empty provider selector', { CC_SIGNUP_PROVIDER: '' }],
        ['empty Brevo API key', {
            CC_SIGNUP_PROVIDER: 'brevo',
            CC_BREVO_API_KEY: '',
            CC_BREVO_SIGNUP_LIST_ID: '42',
            CC_BREVO_DOI_TEMPLATE_ID: '7',
            CC_BREVO_DOI_REDIRECT_URL: CANONICAL_BREVO_REDIRECT_URL
        }],
        ['invalid Brevo list ID', {
            CC_SIGNUP_PROVIDER: 'brevo',
            CC_BREVO_API_KEY: 'synthetic-brevo-key',
            CC_BREVO_SIGNUP_LIST_ID: '0',
            CC_BREVO_DOI_TEMPLATE_ID: '7',
            CC_BREVO_DOI_REDIRECT_URL: CANONICAL_BREVO_REDIRECT_URL
        }],
        ['invalid Brevo template ID', {
            CC_SIGNUP_PROVIDER: 'brevo',
            CC_BREVO_API_KEY: 'synthetic-brevo-key',
            CC_BREVO_SIGNUP_LIST_ID: '42',
            CC_BREVO_DOI_TEMPLATE_ID: '7.5',
            CC_BREVO_DOI_REDIRECT_URL: CANONICAL_BREVO_REDIRECT_URL
        }],
        ['invalid Brevo redirect URL', {
            CC_SIGNUP_PROVIDER: 'brevo',
            CC_BREVO_API_KEY: 'synthetic-brevo-key',
            CC_BREVO_SIGNUP_LIST_ID: '42',
            CC_BREVO_DOI_TEMPLATE_ID: '7',
            CC_BREVO_DOI_REDIRECT_URL: 'javascript:alert(1)'
        }]
    ])('fails closed for %s without constructing a provider or transport', async (_label, envOverrides) => {
        const fetchMock = jest.fn();
        global.fetch = fetchMock as unknown as typeof fetch;
        const { subscribeMember, mockMailerLiteCtor } = await loadMailerActionsModule(envOverrides);

        const result = await subscribeMember(validValues);

        expect(result).toEqual({ ok: false });
        expect(mockMailerLiteCtor).not.toHaveBeenCalled();
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it.each([
        ['an HTTP redirect URL', 'http://example.invalid/confirmed'],
        ['a credential-bearing redirect URL', 'https://user:password@example.invalid/confirmed'],
        ['a non-empty fragment redirect URL', 'https://example.invalid/confirmed#fragment'],
        ['an empty trailing fragment redirect URL', 'https://example.invalid/confirmed#'],
        ['a different host', 'https://other.invalid/confirmed'],
        ['a different path', 'https://example.invalid/other'],
        ['an unexpected query', 'https://example.invalid/confirmed?state=confirmed']
    ])('rejects %s through the provider factory before synthetic transport dispatch', async (_label, redirectUrl) => {
        const fetchMock = jest.fn();
        const env = createBrevoEnvironment(redirectUrl);
        const { createNewsletterSignupProvider } = await loadMailerActionsModule(env);

        expect(() => createNewsletterSignupProvider({ env, fetchImpl: fetchMock as unknown as typeof fetch })).toThrow(
            'Invalid signup configuration: CC_BREVO_DOI_REDIRECT_URL'
        );
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('enforces the canonical production destination when no synthetic override is supplied', async () => {
        const env = createBrevoEnvironment('https://www.cloudcityfestival.com/newsletter/confirmation');
        const fetchMock = jest.fn();
        const { createNewsletterSignupProvider } = await loadMailerActionsModule(env);

        const provider = createNewsletterSignupProvider({ env, fetchImpl: fetchMock as unknown as typeof fetch });
        fetchMock.mockResolvedValueOnce({ ok: true, status: 201 });

        await provider.subscribe(validValues);

        expect(fetchMock).toHaveBeenCalledTimes(1);
        const [, requestInit] = fetchMock.mock.calls[0] as [string, RequestInit];
        expect(JSON.parse(String(requestInit.body))).toEqual(expect.objectContaining({
            redirectionUrl: 'https://www.cloudcityfestival.com/newsletter/confirmation'
        }));
    });

    it('blocks Brevo transport in automated tests even with complete fictional configuration', async () => {
        const fetchMock = jest.fn();
        global.fetch = fetchMock as unknown as typeof fetch;
        const { subscribeMember, mockMailerLiteCtor } = await loadMailerActionsModule({
            CC_SIGNUP_PROVIDER: 'brevo',
            CC_BREVO_API_KEY: 'dummy-brevo-key',
            CC_BREVO_SIGNUP_LIST_ID: '42',
            CC_BREVO_DOI_TEMPLATE_ID: '7',
            CC_BREVO_DOI_REDIRECT_URL: CANONICAL_BREVO_REDIRECT_URL,
        });

        const result = await subscribeMember(validValues);

        expect(result).toEqual({ ok: false });
        expect(mockMailerLiteCtor).not.toHaveBeenCalled();
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('wires the Brevo transport through the server action outside automated test mode', async () => {
        const fetchMock = jest.fn().mockResolvedValue({ ok: true, status: 201 });
        global.fetch = fetchMock as unknown as typeof fetch;
        const { subscribeMember, mockMailerLiteCtor } = await loadMailerActionsModule(
            createBrevoEnvironment(),
            'development'
        );

        const result = await subscribeMember(validValues);

        expect(result).toEqual({ ok: true });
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
                redirectionUrl: CANONICAL_BREVO_REDIRECT_URL,
                templateId: 7,
                attributes: {
                    FIRSTNAME: 'Ada'
                }
            }),
            redirect: 'error',
            cache: 'no-store'
        });
        expect(requestInit.signal).toBeTruthy();
    });

    it('maps an ambiguous Brevo response through the public action without retrying', async () => {
        const fetchMock = jest.fn().mockResolvedValue({ ok: true, status: 204 });
        global.fetch = fetchMock as unknown as typeof fetch;
        const { subscribeMember } = await loadMailerActionsModule(createBrevoEnvironment(), 'development');

        const result = await subscribeMember(validValues);

        expect(result).toEqual({ ok: false, outcome: 'unknown' });
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('maps a nameless Brevo submission through the public action without a last-name attribute', async () => {
        const fetchMock = jest.fn().mockResolvedValue({ ok: true, status: 201 });
        global.fetch = fetchMock as unknown as typeof fetch;
        const { subscribeMember } = await loadMailerActionsModule(createBrevoEnvironment(), 'development');

        const result = await subscribeMember({
            email: 'ada@example.com',
            lastName: 'Lovelace',
            other: ''
        });

        expect(result).toEqual({ ok: true });
        const [, requestInit] = fetchMock.mock.calls[0] as [string, RequestInit];
        expect(JSON.parse(String(requestInit.body))).toEqual({
            email: 'ada@example.com',
            includeListIds: [42],
            redirectionUrl: CANONICAL_BREVO_REDIRECT_URL,
            templateId: 7
        });
    });

    it('maps a valid Brevo DOI request only through an explicitly injected synthetic transport', async () => {
        const fetchMock = jest.fn().mockResolvedValue({ ok: true, status: 201 });
        const env = {
            CC_SIGNUP_PROVIDER: 'brevo',
            CC_BREVO_API_KEY: 'synthetic-brevo-key',
            CC_BREVO_SIGNUP_LIST_ID: '42',
            CC_BREVO_DOI_TEMPLATE_ID: '7',
            CC_BREVO_DOI_REDIRECT_URL: CANONICAL_BREVO_REDIRECT_URL,
        };
        const { createNewsletterSignupProvider, mockMailerLiteCtor } = await loadMailerActionsModule(env);
        const provider = createNewsletterSignupProvider({ env, fetchImpl: fetchMock as unknown as typeof fetch });

        await provider.subscribe({
            firstName: 'Ada',
            lastName: 'Lovelace',
            email: 'ada@example.com',
            other: '',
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
                    'api-key': 'synthetic-brevo-key',
                },
                body: JSON.stringify({
                    email: 'ada@example.com',
                    includeListIds: [42],
                    redirectionUrl: CANONICAL_BREVO_REDIRECT_URL,
                    templateId: 7,
                    attributes: {
                        FIRSTNAME: 'Ada'
                    },
                }),
                redirect: 'error',
                cache: 'no-store',
        });
        expect(requestInit.signal).toBeTruthy();
    });

    it('omits Brevo name attributes when first name is absent or blank', async () => {
        const fetchMock = jest.fn().mockResolvedValue({ ok: true, status: 201 });
        const env = createBrevoEnvironment();
        const { createNewsletterSignupProvider } = await loadMailerActionsModule(env);
        const provider = createNewsletterSignupProvider({ env, fetchImpl: fetchMock as unknown as typeof fetch });

        await provider.subscribe({
            email: 'ada@example.com',
            firstName: '',
            lastName: 'Lovelace',
            other: ''
        });

        const [, requestInit] = fetchMock.mock.calls[0] as [string, RequestInit];
        expect(JSON.parse(String(requestInit.body))).toEqual({
            email: 'ada@example.com',
            includeListIds: [42],
            redirectionUrl: CANONICAL_BREVO_REDIRECT_URL,
            templateId: 7
        });
    });

    it.each([200, 202, 204])('classifies unexpected successful HTTP %s as ambiguous without retrying', async status => {
        const fetchMock = jest.fn().mockResolvedValue({ ok: true, status });
        const env = {
            CC_SIGNUP_PROVIDER: 'brevo',
            CC_BREVO_API_KEY: 'synthetic-brevo-key',
            CC_BREVO_SIGNUP_LIST_ID: '42',
            CC_BREVO_DOI_TEMPLATE_ID: '7',
            CC_BREVO_DOI_REDIRECT_URL: CANONICAL_BREVO_REDIRECT_URL,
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
            CC_BREVO_DOI_REDIRECT_URL: CANONICAL_BREVO_REDIRECT_URL,
        };
        const { createNewsletterSignupProvider } = await loadMailerActionsModule(env);
        const provider = createNewsletterSignupProvider({ env, fetchImpl: fetchMock as unknown as typeof fetch });

        await expect(provider.subscribe(validValues)).rejects.toThrow('Newsletter signup outcome is unknown.');
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('classifies a real loopback redirect as ambiguous without following it or retrying', async () => {
        let initialRequests = 0;
        let finalRequests = 0;
        const loopback = await createLoopbackServer((request, response) => {
            if (request.url === '/initial') {
                initialRequests += 1;
                response.writeHead(302, { Location: '/final' });
                response.end();
                return;
            }

            if (request.url === '/final') {
                finalRequests += 1;
                response.writeHead(201);
                response.end();
            }
        });
        const env = {
            CC_SIGNUP_PROVIDER: 'brevo',
            CC_BREVO_API_KEY: 'synthetic-brevo-key',
            CC_BREVO_SIGNUP_LIST_ID: '42',
            CC_BREVO_DOI_TEMPLATE_ID: '7',
            CC_BREVO_DOI_REDIRECT_URL: CANONICAL_BREVO_REDIRECT_URL,
        };

        try {
            const { createNewsletterSignupProvider } = await loadMailerActionsModule(env);
            const transport = async (input: RequestInfo | URL, init?: RequestInit) => {
                expect(String(input)).toBe('https://api.brevo.com/v3/contacts/doubleOptinConfirmation');
                return fetch(`${loopback.url}/initial`, init);
            };
            const provider = createNewsletterSignupProvider({ env, fetchImpl: transport });

            await expect(provider.subscribe(validValues)).rejects.toThrow('Newsletter signup outcome is unknown.');
            expect(initialRequests).toBe(1);
            expect(finalRequests).toBe(0);
        } finally {
            await loopback.close();
        }
    });

    it('classifies a real loopback timeout as ambiguous without retrying', async () => {
        let requests = 0;
        const loopback = await createLoopbackServer((_request, _response) => {
            requests += 1;
        });
        const timeoutSpy = jest.spyOn(AbortSignal, 'timeout').mockImplementation(() => {
            const controller = new AbortController();
            setTimeout(() => controller.abort(), 20);
            return controller.signal;
        });
        const env = {
            CC_SIGNUP_PROVIDER: 'brevo',
            CC_BREVO_API_KEY: 'synthetic-brevo-key',
            CC_BREVO_SIGNUP_LIST_ID: '42',
            CC_BREVO_DOI_TEMPLATE_ID: '7',
            CC_BREVO_DOI_REDIRECT_URL: CANONICAL_BREVO_REDIRECT_URL,
        };

        try {
            const { createNewsletterSignupProvider } = await loadMailerActionsModule(env);
            const transport = async (_input: RequestInfo | URL, init?: RequestInit) =>
                fetch(`${loopback.url}/hang`, init);
            const provider = createNewsletterSignupProvider({ env, fetchImpl: transport });

            await expect(provider.subscribe(validValues)).rejects.toThrow('Newsletter signup outcome is unknown.');
            expect(requests).toBe(1);
            expect(timeoutSpy).toHaveBeenCalledWith(5_000);
        } finally {
            timeoutSpy.mockRestore();
            await loopback.close();
        }
    });

    it('classifies a rejected Brevo transport as ambiguous without retrying', async () => {
        const fetchMock = jest.fn().mockRejectedValue(new Error('socket closed'));
        const env = {
            CC_SIGNUP_PROVIDER: 'brevo',
            CC_BREVO_API_KEY: 'synthetic-brevo-key',
            CC_BREVO_SIGNUP_LIST_ID: '42',
            CC_BREVO_DOI_TEMPLATE_ID: '7',
            CC_BREVO_DOI_REDIRECT_URL: CANONICAL_BREVO_REDIRECT_URL,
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
            CC_BREVO_DOI_REDIRECT_URL: CANONICAL_BREVO_REDIRECT_URL,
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
            CC_BREVO_DOI_REDIRECT_URL: CANONICAL_BREVO_REDIRECT_URL,
        };
        const { createNewsletterSignupProvider } = await loadMailerActionsModule(env);
        const provider = createNewsletterSignupProvider({ env, fetchImpl: fetchMock as unknown as typeof fetch });

        await expect(provider.subscribe(validValues)).rejects.toThrow('Newsletter provider rejected the signup request.');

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
