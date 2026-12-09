import { expect, Page, test } from '@playwright/test';
import {
    consumeIntentionalAbort,
    filterUnexpectedConsoleErrors,
    type ConsoleError,
    type RequestFailure,
    type RequestIdentity
} from './clo-214-production-smoke-diagnostics';

type BrowserDiagnostics = {
    consoleErrors: ConsoleError[];
    pageErrors: string[];
    intentionalAborts: RequestIdentity[];
    intentionalAbortFailures: RequestFailure[];
    unexpectedRequestFailures: RequestFailure[];
};

const publicBaseURL = process.env.CLO214_PUBLIC_BASE_URL || 'https://cloudcityfestival.com/';
const negativeBaseURL = process.env.CLO214_NEGATIVE_BASE_URL || 'https://cirquitree.com/';
const diagnosticsByPage = new WeakMap<Page, BrowserDiagnostics>();

const installDiagnostics = async (page: Page) => {
    const diagnostics: BrowserDiagnostics = {
        consoleErrors: [],
        pageErrors: [],
        intentionalAborts: [],
        intentionalAbortFailures: [],
        unexpectedRequestFailures: []
    };
    diagnosticsByPage.set(page, diagnostics);

    page.on('console', message => {
        if (message.type() === 'error') {
            diagnostics.consoleErrors.push({
                message: message.text(),
                url: message.location().url
            });
        }
    });
    page.on('pageerror', error => diagnostics.pageErrors.push(error.message));

    page.on('requestfailed', request => {
        const failure: RequestFailure = {
            method: request.method(),
            url: request.url(),
            errorText: request.failure()?.errorText || 'unknown'
        };

        if (consumeIntentionalAbort(diagnostics.intentionalAborts, failure)) {
            diagnostics.intentionalAbortFailures.push(failure);
            return;
        }

        diagnostics.unexpectedRequestFailures.push(failure);
    });

    await page.route('**/*', async route => {
        const request = route.request();
        if (!['GET', 'HEAD'].includes(request.method())) {
            diagnostics.intentionalAborts.push({ method: request.method(), url: request.url() });
            await route.abort();
            return;
        }

        await route.continue();
    });
};

test.beforeEach(async ({ page }) => {
    await installDiagnostics(page);
});

test.afterEach(async ({ page }, testInfo) => {
    const diagnostics = diagnosticsByPage.get(page);
    expect(diagnostics, `${testInfo.title} diagnostics were not installed`).toBeDefined();
    expect(diagnostics?.intentionalAborts, 'An intentional request abort was not observed as failed').toEqual([]);
    expect(diagnostics?.unexpectedRequestFailures, 'Unexpected browser request failures').toEqual([]);
    expect(
        filterUnexpectedConsoleErrors(diagnostics?.consoleErrors || [], diagnostics?.intentionalAbortFailures || []),
        'Unexpected browser console errors'
    ).toEqual([]);
    expect(diagnostics?.pageErrors, 'Unexpected browser page errors').toEqual([]);
});

test('verifies canonical Cloud City home presentation', async ({ page }) => {
    const homeResponse = await page.goto(publicBaseURL, { waitUntil: 'domcontentloaded' });
    expect(homeResponse?.status()).toBe(200);
    await expect(page).toHaveURL(/^https:\/\/www\.cloudcityfestival\.com\/?$/);
    await expect(page).toHaveTitle(/Cloud City/i);
    await expect(page.getByRole('heading', { name: 'Cloud City', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Articles', exact: true })).toBeVisible();
});

test('verifies canonical Cloud City blog route independently', async ({ page }) => {
    const blogResponse = await page.goto(new URL('/blog', publicBaseURL).toString(), { waitUntil: 'domcontentloaded' });
    expect(blogResponse?.status()).toBe(200);
    await expect(page).toHaveURL(/https:\/\/www\.cloudcityfestival\.com\/blog\/?$/);
    await expect(page.getByRole('heading', { name: 'Articles', exact: true })).toBeVisible();
});

test('verifies canonical Cloud City privacy route independently', async ({ page }) => {
    const privacyResponse = await page.goto(new URL('/privacy-policy', publicBaseURL).toString(), {
        waitUntil: 'domcontentloaded'
    });
    expect(privacyResponse?.status()).toBe(200);
    await expect(page).toHaveURL(/https:\/\/www\.cloudcityfestival\.com\/privacy-policy\/?$/);
});

test('verifies CirquiTree does not present an ordinary WordPress frontend', async ({ page }) => {
    const response = await page.goto(negativeBaseURL, { waitUntil: 'domcontentloaded' });
    expect(response?.status()).toBe(200);
    await expect(page).not.toHaveTitle(/WordPress/i);
    const presentation = await page.locator('html').evaluate(element => element.outerHTML.toLowerCase());
    const visibleText = await page.locator('body').innerText();

    expect(visibleText.trim().length, 'CirquiTree public page should have visible content').toBeGreaterThan(20);
    await expect(page.locator('meta[name="generator"][content*="WordPress" i]')).toHaveCount(0);
    await expect(page.locator('link[rel="https://api.w.org/"]')).toHaveCount(0);

    for (const marker of [
        'proudly powered by wordpress',
        'sample page',
        'wp-content/themes/',
        'wp-includes/css/',
        'wordpress.org'
    ]) {
        expect(presentation, `ordinary WordPress presentation marker: ${marker}`).not.toContain(marker);
    }
});
