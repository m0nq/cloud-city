import { expect, Page, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { spawn } from 'node:child_process';

const fixtureURL = process.env.CC_FIXTURE_URL || 'http://127.0.0.1:4318';
const canonicalConfirmationURL = 'https://www.cloudcityfestival.com/newsletter/confirmation';

const localHosts = new Set(['127.0.0.1', 'localhost']);

type BrowserDiagnostics = {
    consoleErrors: string[];
    consoleWarnings: string[];
    pageErrors: string[];
    expectedConsoleErrorSubstrings: string[];
    expectedConsoleWarningSubstrings: string[];
    externalAttempts: string[];
    externalAborts: { url: string; error: string | undefined }[];
    externalResponses: string[];
    externalNavigations: string[];
};

const diagnosticsByPage = new WeakMap<Page, BrowserDiagnostics>();
type AxeScanResult = Awaited<ReturnType<AxeBuilder['analyze']>>;

const isExternalRequest = (url: string) => {
    const parsed = new URL(url);
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && !localHosts.has(parsed.hostname);
};

const setFixtureState = async (state: 'empty' | 'populated' | 'delayed' | 'failed') => {
    const response = await fetch(`${fixtureURL}/__cc_fixture/state/${state}`);
    expect(response.ok).toBeTruthy();
};

const setSignupState = async (state: 'success' | 'failure' | 'delayed-success') => {
    const response = await fetch(`${fixtureURL}/__cc_fixture/signup-state/${state}`);
    expect(response.ok).toBeTruthy();
};

const readSignupRequests = async () => {
    const response = await fetch(`${fixtureURL}/__cc_fixture/signup-requests`);
    expect(response.ok).toBeTruthy();
    return (await response.json()) as {
        signupState: string;
        requests: Record<string, unknown>[];
    };
};

const launchStatePreview = async (state: 'empty' | 'populated' | 'delayed' | 'failed', port: number) => {
    const previewURL = `http://127.0.0.1:${port}`;
    const output: string[] = [];
    const preview = spawn(
        process.execPath,
        ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', String(port)],
        {
            cwd: process.cwd(),
            env: {
                PATH: process.env.PATH || '',
                HOME: process.env.HOME || '',
                TMPDIR: process.env.TMPDIR || '/tmp',
                NODE_ENV: 'production',
                NEXT_TELEMETRY_DISABLED: '1',
                ...(process.env.COREPACK_HOME ? { COREPACK_HOME: process.env.COREPACK_HOME } : {}),
                WORDPRESS_API_URL: `${fixtureURL}/graphql?state=${state}`,
                CC_API_KEY: '',
                GA4_MEASUREMENT_ID: ''
            },
            stdio: ['ignore', 'pipe', 'pipe']
        }
    );
    preview.stdout?.on('data', chunk => output.push(String(chunk)));
    preview.stderr?.on('data', chunk => output.push(String(chunk)));

    const stop = async () => {
        if (preview.exitCode !== null) {
            return;
        }

        await new Promise<void>(resolve => {
            const timeout = setTimeout(() => {
                preview.kill('SIGKILL');
                resolve();
            }, 5_000);
            preview.once('exit', () => {
                clearTimeout(timeout);
                resolve();
            });
            preview.kill('SIGTERM');
        });
    };

    const deadline = Date.now() + 30_000;
    while (Date.now() < deadline) {
        try {
            const response = await fetch(previewURL);
            if (response.status < 500) {
                return { url: previewURL, stop };
            }
        } catch {
            // The preview is still starting.
        }

        await new Promise(resolve => setTimeout(resolve, 250));
    }

    await stop();
    throw new Error(`Synthetic ${state} preview did not become ready.\n${output.join('')}`);
};

const launchConfiguredPreview = async (
    port: number,
    envOverrides: Record<string, string>
) => {
    const previewURL = `http://127.0.0.1:${port}`;
    const output: string[] = [];
    const preview = spawn(
        process.execPath,
        ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', String(port)],
        {
            cwd: process.cwd(),
            env: {
                PATH: process.env.PATH || '',
                HOME: process.env.HOME || '',
                TMPDIR: process.env.TMPDIR || '/tmp',
                NODE_ENV: 'production',
                NEXT_TELEMETRY_DISABLED: '1',
                ...(process.env.COREPACK_HOME ? { COREPACK_HOME: process.env.COREPACK_HOME } : {}),
                WORDPRESS_API_URL: `${fixtureURL}/graphql`,
                CC_API_KEY: '',
                CC_SYNTHETIC_MAILERLITE_BASE_PATH: fixtureURL,
                CC_SYNTHETIC_PROVIDER_MODE: '1',
                GA4_MEASUREMENT_ID: '',
                ...envOverrides
            },
            stdio: ['ignore', 'pipe', 'pipe']
        }
    );
    preview.stdout?.on('data', chunk => output.push(String(chunk)));
    preview.stderr?.on('data', chunk => output.push(String(chunk)));

    const stop = async () => {
        if (preview.exitCode !== null) {
            return;
        }

        await new Promise<void>(resolve => {
            const timeout = setTimeout(() => {
                preview.kill('SIGKILL');
                resolve();
            }, 5_000);
            preview.once('exit', () => {
                clearTimeout(timeout);
                resolve();
            });
            preview.kill('SIGTERM');
        });
    };

    const deadline = Date.now() + 30_000;
    while (Date.now() < deadline) {
        try {
            const response = await fetch(previewURL);
            if (response.status < 500) {
                return { url: previewURL, stop };
            }
        } catch {
            // The preview is still starting.
        }

        await new Promise(resolve => setTimeout(resolve, 250));
    }

    await stop();
    throw new Error(`Synthetic configured preview did not become ready.\n${output.join('')}`);
};

const relationshipSection = (page: Page) => page.locator('section[aria-labelledby="join-title"]');

const installBrowserDiagnostics = async (page: Page) => {
    const diagnostics: BrowserDiagnostics = {
        consoleErrors: [],
        consoleWarnings: [],
        pageErrors: [],
        expectedConsoleErrorSubstrings: [],
        expectedConsoleWarningSubstrings: [],
        externalAttempts: [],
        externalAborts: [],
        externalResponses: [],
        externalNavigations: []
    };
    diagnosticsByPage.set(page, diagnostics);

    page.on('console', message => {
        if (message.type() === 'error') {
            diagnostics.consoleErrors.push(message.text());
        }
        if (message.type() === 'warning') {
            diagnostics.consoleWarnings.push(message.text());
        }
    });
    page.on('pageerror', error => diagnostics.pageErrors.push(error.message));
    page.on('request', request => {
        if (isExternalRequest(request.url())) {
            diagnostics.externalAttempts.push(request.url());
            if (request.isNavigationRequest()) {
                diagnostics.externalNavigations.push(request.url());
            }
        }
    });
    page.on('requestfailed', request => {
        if (isExternalRequest(request.url())) {
            diagnostics.externalAborts.push({
                url: request.url(),
                error: request.failure()?.errorText
            });
        }
    });
    page.on('response', response => {
        if (isExternalRequest(response.url())) {
            diagnostics.externalResponses.push(response.url());
        }
    });
    await page.route('**/*', async route => {
        if (isExternalRequest(route.request().url())) {
            await route.abort();
            return;
        }

        await route.continue();
    });
};

const unexpectedConsoleMessages = (messages: string[], expectedSubstrings: string[], diagnostics: BrowserDiagnostics) =>
    messages.filter(message => {
        if (expectedSubstrings.some(substring => message.includes(substring))) {
            return false;
        }

        return !(message === 'Failed to load resource: net::ERR_FAILED' && diagnostics.externalAborts.length > 0);
    });

const axeFingerprint = (ruleId: string, node: { html: string; target: unknown }) => {
    const href = node.html.match(/\shref="([^"]+)"/)?.[1];
    const target = Array.isArray(node.target) ? node.target.join(' > ') : String(node.target);
    return `${ruleId}|${href || target}`;
};

const inheritedAxeFindings = new Map([
    ['link-name|https://www.instagram.com/cloudcityfestival', 'signup-footer-accessibility-remediation: footer Instagram icon accessible name'],
    ['link-name|https://www.facebook.com/cloudcityfestival/', 'signup-footer-accessibility-remediation: footer Facebook icon accessible name']
]);

test.beforeEach(async ({ page }) => {
    await installBrowserDiagnostics(page);
    await setFixtureState('populated');
    await setSignupState('success');
});

test.afterEach(async ({ page }, testInfo) => {
    const diagnostics = diagnosticsByPage.get(page);
    if (!diagnostics) {
        return;
    }

    const unexpectedConsoleErrors = unexpectedConsoleMessages(
        diagnostics.consoleErrors,
        diagnostics.expectedConsoleErrorSubstrings,
        diagnostics
    );
    const unexpectedConsoleWarnings = unexpectedConsoleMessages(
        diagnostics.consoleWarnings,
        diagnostics.expectedConsoleWarningSubstrings,
        diagnostics
    );

    await testInfo.attach('browser-diagnostics', {
        body: Buffer.from(
            JSON.stringify(
                {
                    ...diagnostics,
                    unexpectedConsoleErrors,
                    unexpectedConsoleWarnings
                },
                null,
                2
            )
        ),
        contentType: 'application/json'
    });
    expect(unexpectedConsoleErrors, 'Unexpected console errors').toEqual([]);
    expect(unexpectedConsoleWarnings, 'Unexpected console warnings').toEqual([]);
    expect(diagnostics.pageErrors, 'Unexpected page errors').toEqual([]);
});

test('preserves relationship geometry and reflow across supported widths', async ({ page }) => {
    for (const viewport of [
        { width: 1440, height: 900 },
        { width: 1024, height: 900 },
        { width: 390, height: 844 },
        { width: 320, height: 568 }
    ]) {
        await page.setViewportSize(viewport);
        await page.goto('/');

        const relationship = relationshipSection(page);
        await expect(relationship).toBeVisible();
        const ornament = relationship.locator('div[aria-hidden="true"]').first();
        const primaryCTA = relationship.getByRole('link', { name: 'Follow us on Partiful' });
        const relationshipBox = await relationship.boundingBox();
        const ornamentBox = await ornament.boundingBox();
        const ctaBox = await primaryCTA.boundingBox();

        expect(relationshipBox).not.toBeNull();
        expect(ornamentBox).not.toBeNull();
        expect(ctaBox).not.toBeNull();
        expect(ornamentBox?.width).toBeGreaterThanOrEqual((ctaBox?.width || 0) - 1);
        expect(ornamentBox?.width).toBeLessThanOrEqual((relationshipBox?.width || 0) + 1);
        const documentWidths = await page.evaluate(() => ({
            scrollWidth: document.documentElement.scrollWidth,
            clientWidth: document.documentElement.clientWidth
        }));
        expect(documentWidths.scrollWidth).toBeLessThanOrEqual(documentWidths.clientWidth);
    }
});

test('supports keyboard disclosure, focus visibility, persistence, and form validation', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    const relationship = relationshipSection(page);
    const primaryCTA = relationship.getByRole('link', { name: 'Follow us on Partiful' });
    const disclosure = relationship.getByText('Prefer email updates?', { exact: true });
    const details = relationship.locator('details');
    const ornament = relationship.locator('div[aria-hidden="true"]').first();
    const before = await ornament.boundingBox();

    await expect(primaryCTA).toHaveAttribute('href', 'https://partiful.com/u/DP5LUHhnO6h071bspIY6');
    await expect(primaryCTA).not.toHaveAttribute('href', '/#sign-up');
    await expect(relationship.getByText("Discover what's next.", { exact: true })).toBeVisible();
    await primaryCTA.focus();
    await expect(primaryCTA).toBeFocused();
    const focusStyle = await primaryCTA.evaluate(node => {
        const computed = getComputedStyle(node);
        return {
            outlineStyle: computed.outlineStyle,
            outlineWidth: computed.outlineWidth,
            outlineOffset: computed.outlineOffset
        };
    });
    expect(focusStyle.outlineStyle).toBe('solid');
    expect(focusStyle.outlineWidth).toBe('2px');
    expect(focusStyle.outlineOffset).toBe('5px');

    await page.keyboard.press('Tab');
    await expect(disclosure).toBeFocused();
    await page.keyboard.press('Enter');

    await expect(details).toHaveAttribute('open', '');
    await expect(relationship.getByText('Sign up to receive Cloud City updates.', { exact: true })).toBeVisible();
    await expect(relationship.getByText(/Look out for an email to confirm your subscription\. Unsubscribe at any time\./)).toBeVisible();
    const firstName = relationship.getByLabel('First Name (Optional)');
    const email = relationship.getByLabel('Email');
    await expect(firstName).not.toHaveAttribute('aria-required');
    await expect(email).toHaveAttribute('aria-required', 'true');
    await firstName.fill('Synthetic Tester');
    await email.fill('synthetic@example.invalid');
    const after = await ornament.boundingBox();
    expect(after?.width).toBeCloseTo(before?.width || 0, 0);

    await disclosure.focus();
    await page.keyboard.press('Enter');
    await expect(details).not.toHaveAttribute('open', '');
    await page.keyboard.press('Enter');
    await expect(firstName).toHaveValue('Synthetic Tester');
    await expect(email).toHaveValue('synthetic@example.invalid');

    await firstName.fill('');
    await email.fill('not-an-email');
    await relationship.getByRole('button', { name: 'Subscribe' }).click();
    await expect(firstName).toHaveAttribute('aria-invalid', 'false');
    await expect(relationship.getByText("That email doesn't look quite right...")).toHaveAttribute('role', 'alert');
    await expect(email).toHaveAttribute('aria-describedby', 'email-error');
});

test('submits the rendered form through the loopback MailerLite boundary and reports accessible success', async ({ page }) => {
    await page.goto('/');

    const relationship = relationshipSection(page);
    await relationship.getByText('Prefer email updates?', { exact: true }).click();
    await relationship.getByLabel('First Name (Optional)').fill('Ada');
    await relationship.getByLabel('Email').fill('ada@example.invalid');
    await relationship.getByRole('button', { name: 'Subscribe' }).click();

    await expect(relationship.getByRole('status')).toHaveText(/Check your email to confirm your subscription/i);
    const signup = await readSignupRequests();
    expect(signup.requests).toHaveLength(1);
    expect(signup.requests[0]).toMatchObject({
        email: 'ada@example.invalid',
        fields: {
            name: 'Ada'
        },
        groups: ['125237533318579422'],
        status: 'unconfirmed'
    });
});

test('submits an email-only signup without overwriting historical name attributes', async ({ page }) => {
    await page.goto('/');

    const relationship = relationshipSection(page);
    await relationship.getByText('Prefer email updates?', { exact: true }).click();
    await relationship.getByLabel('Email').fill('email-only@example.invalid');
    await relationship.getByRole('button', { name: 'Subscribe' }).click();

    await expect(relationship.getByRole('status')).toHaveText(/Check your email to confirm your subscription/i);
    const signup = await readSignupRequests();
    expect(signup.requests).toHaveLength(1);
    expect(signup.requests[0]).toMatchObject({
        email: 'email-only@example.invalid',
        groups: ['125237533318579422'],
        status: 'unconfirmed'
    });
    expect(signup.requests[0]).not.toHaveProperty('fields');
});

test('renders failure feedback and recovers on a later submission', async ({ page }) => {
    await setSignupState('failure');
    await page.goto('/');

    const relationship = relationshipSection(page);
    await relationship.getByText('Prefer email updates?', { exact: true }).click();
    await relationship.getByLabel('First Name (Optional)').fill('Ada');
    await relationship.getByLabel('Email').fill('ada@example.invalid');
    await relationship.getByRole('button', { name: 'Subscribe' }).click();

    const alert = relationship.getByRole('alert');
    await expect(alert).toHaveText("That didn't work for some reason. Try again.");
    await expect(relationship.locator('form')).toHaveAttribute('aria-describedby', 'signup-form-error');

    await setSignupState('success');
    await relationship.getByRole('button', { name: 'Subscribe' }).click();
    await expect(relationship.getByRole('status')).toHaveText(/Check your email to confirm your subscription/i);
    expect((await readSignupRequests()).requests).toHaveLength(1);
});

test('prevents duplicate server-action submissions while the loopback provider is delayed', async ({ page }) => {
    await setSignupState('delayed-success');
    await page.goto('/');

    const relationship = relationshipSection(page);
    await relationship.getByText('Prefer email updates?', { exact: true }).click();
    await relationship.getByLabel('First Name (Optional)').fill('Ada');
    await relationship.getByLabel('Email').fill('ada@example.invalid');
    const submit = relationship.locator('button[type="submit"]');
    await submit.click();
    await expect(submit).toBeDisabled();
    await expect(submit).toHaveAttribute('aria-busy', 'true');
    await page.evaluate(() => document.querySelector('form')?.requestSubmit());

    await expect(relationship.getByRole('status')).toHaveText(/Check your email to confirm your subscription/i);
    expect((await readSignupRequests()).requests).toHaveLength(1);
});

test('fails closed for malformed Brevo configuration in the rendered server-action journey', async ({ page }) => {
    const preview = await launchConfiguredPreview(3424, {
        CC_SIGNUP_PROVIDER: 'brevo',
        CC_BREVO_API_KEY: 'synthetic-brevo-key',
        CC_BREVO_SIGNUP_LIST_ID: '42',
        CC_BREVO_DOI_TEMPLATE_ID: 'not-an-id',
        CC_BREVO_DOI_REDIRECT_URL: canonicalConfirmationURL
    });

    try {
        await page.goto(`${preview.url}/`);
        const relationship = relationshipSection(page);
        await relationship.getByText('Prefer email updates?', { exact: true }).click();
        await relationship.getByLabel('First Name (Optional)').fill('Ada');
        await relationship.getByLabel('Email').fill('ada@example.invalid');
        await relationship.getByRole('button', { name: 'Subscribe' }).click();

        await expect(relationship.getByRole('alert')).toHaveText("That didn't work for some reason. Try again.");
        expect((await readSignupRequests()).requests).toHaveLength(0);
    } finally {
        await preview.stop();
    }
});

test('keeps production confirmation semantics neutral for untrusted query state', async ({ page }) => {
    await page.goto('/newsletter/confirmation?state=confirmed');
    await expect(page.getByRole('heading', { name: 'Check your inbox' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Confirmed' })).toHaveCount(0);

    await page.goto('/newsletter/confirmation?state=confirmed&state=invalid');
    await expect(page.getByRole('heading', { name: 'Check your inbox' })).toBeVisible();
    await expect(page.getByText(/If you've already confirmed your subscription/)).toBeVisible();
});

test('recovers Original 01 motion through rapid pointer re-entry and media safeguards', async ({ page }) => {
    await page.goto('/');
    const relationship = relationshipSection(page);
    const primaryCTA = relationship.getByRole('link', { name: 'Follow us on Partiful' });
    const arrow = primaryCTA.locator('svg').first();
    const glint = primaryCTA.locator('span[aria-hidden="true"] > span').first();
    await primaryCTA.scrollIntoViewIfNeeded();
    const box = await primaryCTA.boundingBox();
    expect(box).not.toBeNull();

    await page.mouse.move(0, 0);
    await page.mouse.move((box?.x || 0) + (box?.width || 0) / 2, (box?.y || 0) + (box?.height || 0) / 2);
    await expect.poll(() => arrow.evaluate(node => getComputedStyle(node).transform)).not.toBe('none');
    await page.mouse.move(0, 0);
    await expect.poll(() => arrow.evaluate(node => getComputedStyle(node).transform)).toBe('none');
    await page.mouse.move((box?.x || 0) + (box?.width || 0) / 2, (box?.y || 0) + (box?.height || 0) / 2);
    await page.mouse.move(0, 0);
    await expect.poll(() => arrow.evaluate(node => getComputedStyle(node).transform)).toBe('none');

    await primaryCTA.hover();
    const hoverContract = await primaryCTA.evaluate(node => {
        const before = getComputedStyle(node, '::before');
        const arrowNode = node.querySelector('svg');
        const arrowStyle = arrowNode ? getComputedStyle(arrowNode) : null;
        return {
            sweepDuration: before.animationDuration,
            sweepTiming: before.animationTimingFunction,
            arrowTransform: arrowStyle?.transform,
            arrowTransition: arrowStyle?.transitionDuration
        };
    });
    expect(hoverContract.sweepDuration).toBe('0.52s');
    expect(hoverContract.sweepTiming).toBe('ease-out');
    expect(hoverContract.arrowTransform).not.toBe('none');
    expect(hoverContract.arrowTransition).toBe('0.26s');
    await expect(glint).toHaveCSS('width', '8px');
    await expect(glint).toHaveCSS('height', '8px');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await primaryCTA.hover();
    const reducedContract = await primaryCTA.evaluate(node => {
        const before = getComputedStyle(node, '::before');
        const arrowNode = node.querySelector('svg');
        const arrowStyle = arrowNode ? getComputedStyle(arrowNode) : null;
        return {
            sweepAnimation: before.animationName,
            arrowTransition: arrowStyle?.transitionDuration
        };
    });
    expect(reducedContract.sweepAnimation).toBe('none');
    expect(reducedContract.arrowTransition).toBe('0s');

    await page.emulateMedia({ reducedMotion: 'no-preference', forcedColors: 'active' });
    await expect(primaryCTA).toBeVisible();
    await expect(arrow).toBeVisible();
});

test.describe('touch/no-hover', () => {
    test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

    test('keeps basic disclosure activation usable without hover', async ({ page }) => {
        await page.goto('/');
        const relationship = relationshipSection(page);
        const media = await page.evaluate(() => ({
            hover: window.matchMedia('(hover: hover)').matches,
            coarse: window.matchMedia('(pointer: coarse)').matches
        }));
        expect(media.hover).toBeFalsy();
        expect(media.coarse).toBeTruthy();

        const disclosure = relationship.getByText('Prefer email updates?', { exact: true });
        await disclosure.tap();
        await expect(relationship.locator('details')).toHaveAttribute('open', '');
        await expect(relationship.getByLabel('First Name (Optional)')).toBeVisible();
    });
});

test('keeps synthetic event states distinct and visitor-readable', async ({ page }, testInfo) => {
    const events = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Events', exact: true }) });
    const diagnostics = diagnosticsByPage.get(page);
    if (!diagnostics) {
        throw new Error('Browser diagnostics were not installed for the synthetic event-state test.');
    }

    const statePreview = async (
        state: 'empty' | 'populated' | 'delayed' | 'failed',
        assertion: () => Promise<void>,
        port: number
    ) => {
        const preview = await launchStatePreview(state, port);
        try {
            await page.goto(`${preview.url}/`);
            await assertion();
        } finally {
            await preview.stop();
        }
    };

    await statePreview(
        'empty',
        async () => {
            await expect(events).toHaveCount(1);
            await expect(events.getByRole('heading', { name: 'No upcoming events' })).toBeVisible();
            await expect(events.locator('p').filter({ hasText: 'Sign up to get the latest.' })).toHaveText(
                /^\s*Sign up to get the latest\.\s*☝🏽\s*$/
            );
            await expect(events.getByRole('link', { name: '☝🏽', exact: true })).toHaveAttribute('href', '/#sign-up');
            await expect(events.getByRole('link', { name: 'Follow us on Partiful', exact: true })).toHaveCount(0);
        },
        3420
    );
    diagnostics.expectedConsoleErrorSubstrings.push('status of 500');
    await statePreview(
        'populated',
        async () => {
            await expect(events.getByRole('heading', { name: 'Synthetic Cloud City Gathering' })).toBeVisible();
            await expect(events.getByRole('heading', { name: 'No upcoming events' })).toHaveCount(0);
        },
        3421
    );
    await statePreview(
        'failed',
        async () => {
            await expect(
                events.getByText('There was a problem loading the events. Reload the page to try again.')
            ).toBeVisible();
        },
        3422
    );

    diagnostics.expectedConsoleWarningSubstrings.push(
        "preloaded using link preload but not used within a few seconds from the window's load event"
    );

    const expectedSyntheticConsoleErrors = diagnostics.consoleErrors.filter(message =>
        message.includes('Error fetching events:')
    );
    const expectedBrowserFailureDiagnostics = diagnostics.consoleErrors.filter(
        message =>
            message.includes('Failed to load resource: net::ERR_FAILED') ||
            message.includes('Failed to load resource: the server responded with a status of 500')
    );
    await testInfo.attach('event-state-diagnostics', {
        body: Buffer.from(
            JSON.stringify(
                {
                    failedState: 'visitor recovery rendered',
                    expectedSyntheticConsoleErrors,
                    serverLogBoundary:
                        'EventsList catch-block diagnostics are server-side and are not expected in the browser console.',
                    expectedBrowserFailureDiagnostics,
                    unexpectedConsoleErrors: unexpectedConsoleMessages(
                        diagnostics.consoleErrors,
                        diagnostics.expectedConsoleErrorSubstrings,
                        diagnostics
                    ),
                    pageErrors: diagnostics.pageErrors
                },
                null,
                2
            )
        ),
        contentType: 'application/json'
    });
    expect(expectedBrowserFailureDiagnostics).toContainEqual(expect.stringContaining('status of 500'));
    expect(diagnostics.pageErrors).toEqual([]);

    await statePreview(
        'delayed',
        async () => {
            await expect(events.getByRole('heading', { name: 'Synthetic Cloud City Gathering' })).toBeVisible({
                timeout: 5_000
            });
        },
        3423
    );
});

test('navigates canonical event links to matching detail content in occurrence order', async ({ page }) => {
    await setFixtureState('populated');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    const events = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Events', exact: true }) });
    const eventHeadings = events.getByRole('heading', { level: 4 });
    await expect(eventHeadings).toHaveText(['Synthetic Earlier Event', 'Synthetic Cloud City Gathering']);

    const earlierEvent = events.getByRole('link', { name: /Synthetic Earlier Event/ });
    await expect(earlierEvent).toHaveAttribute('href', '/events/synthetic-earlier-event');
    await earlierEvent.focus();
    await expect(earlierEvent).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/events\/synthetic-earlier-event$/);
    await expect(page.getByRole('heading', { name: 'Synthetic Earlier Event', level: 1 })).toBeVisible();
    await expect(page.getByText('Earlier-specific detail content.')).toBeVisible();

    const detailAxe = await new AxeBuilder({ page })
        .include('article')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'])
        .analyze();
    expect(detailAxe.violations).toEqual([]);

    await page.goto('/');
    const gatheringEvent = events.getByRole('link', { name: /Synthetic Cloud City Gathering/ });
    await expect(gatheringEvent).toHaveAttribute('href', '/events/synthetic-cloud-city-gathering');
    await gatheringEvent.click();
    await expect(page).toHaveURL(/\/events\/synthetic-cloud-city-gathering$/);
    await expect(page.getByRole('heading', { name: 'Synthetic Cloud City Gathering', level: 1 })).toBeVisible();
    await expect(page.getByText('Gathering-specific detail content.')).toBeVisible();
    await expect(page.getByText('Earlier-specific detail content.')).toHaveCount(0);

    await page.goto('/events/unknown-synthetic-event');
    await expect(page.getByText('Event not found')).toBeVisible();
});

test('reports applicable A/AA axe findings in collapsed and expanded states', async ({ page }, testInfo) => {
    await page.goto('/');
    const relationship = relationshipSection(page);
    const axeTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'];
    const scans: { state: 'collapsed' | 'expanded'; results: AxeScanResult }[] = [];

    const scan = async (state: 'collapsed' | 'expanded') => {
        const results = await new AxeBuilder({ page }).withTags(axeTags).analyze();
        scans.push({ state, results });
        return results;
    };

    await scan('collapsed');
    await relationship.getByText('Prefer email updates?', { exact: true }).click();
    await expect(relationship.getByLabel('First Name (Optional)')).toBeVisible();
    await scan('expanded');

    const findings = scans.flatMap(scanResult =>
        scanResult.results.violations.flatMap(violation =>
            violation.nodes.map(node => ({
                state: scanResult.state,
                rule: violation.id,
                impact: violation.impact,
                fingerprint: axeFingerprint(violation.id, node),
                html: node.html,
                target: node.target
            }))
        )
    );
    const inherited = findings.filter(finding => inheritedAxeFindings.has(finding.fingerprint));
    const unresolved = findings.filter(finding => !inheritedAxeFindings.has(finding.fingerprint));

    await testInfo.attach('axe-results', {
        body: Buffer.from(
            JSON.stringify(
                {
                    policy: axeTags,
                    scans: scans.map(({ state, results }) => ({
                        state,
                        violations: results.violations,
                        incomplete: results.incomplete,
                        passes: results.passes,
                        inapplicable: results.inapplicable
                    }))
                },
                null,
                2
            )
        ),
        contentType: 'application/json'
    });

    await testInfo.attach('axe-findings', {
        body: Buffer.from(
            JSON.stringify(
                {
                    policy: axeTags,
                    inherited: inherited.map(finding => ({
                        ...finding,
                        owner: inheritedAxeFindings.get(finding.fingerprint)
                    })),
                    unresolved
                },
                null,
                2
            )
        ),
        contentType: 'application/json'
    });
    expect(unresolved, unresolved.map(finding => finding.fingerprint).join(', ')).toEqual([]);
});

test('proves the browser interception boundary without external completion or navigation', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => fetch('https://example.invalid/cloud-city-interception-probe').catch(() => undefined));

    const diagnostics = diagnosticsByPage.get(page);
    await expect
        .poll(() => diagnostics?.externalAttempts.some(url => url.includes('cloud-city-interception-probe')))
        .toBeTruthy();
    await expect
        .poll(() => diagnostics?.externalAborts.some(item => item.url.includes('cloud-city-interception-probe')))
        .toBeTruthy();
    expect(diagnostics?.externalResponses).toEqual([]);
    expect(diagnostics?.externalNavigations).toEqual([]);
    await expect(page).toHaveURL(/127\.0\.0\.1:3417/);
});
