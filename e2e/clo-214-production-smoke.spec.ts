import { expect, Page, test } from '@playwright/test';

type BrowserDiagnostics = {
    consoleErrors: string[];
    pageErrors: string[];
    blockedRequests: string[];
};

const publicBaseURL = process.env.CLO214_PUBLIC_BASE_URL || 'https://cloudcityfestival.com/';
const negativeBaseURL = process.env.CLO214_NEGATIVE_BASE_URL || 'https://cirquitree.com/';
const diagnosticsByPage = new WeakMap<Page, BrowserDiagnostics>();

const installDiagnostics = async (page: Page) => {
    const diagnostics: BrowserDiagnostics = {
        consoleErrors: [],
        pageErrors: [],
        blockedRequests: []
    };
    diagnosticsByPage.set(page, diagnostics);

    page.on('console', message => {
        if (message.type() === 'error') {
            diagnostics.consoleErrors.push(message.text());
        }
    });
    page.on('pageerror', error => diagnostics.pageErrors.push(error.message));

    await page.route('**/*', async route => {
        if (!['GET', 'HEAD'].includes(route.request().method())) {
            diagnostics.blockedRequests.push(`${route.request().method()} ${route.request().url()}`);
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
    const expectedBlockedErrors = diagnostics?.blockedRequests.length || 0;
    let remainingBlockedErrors = expectedBlockedErrors;
    const unexpectedConsoleErrors = (diagnostics?.consoleErrors || []).filter(message => {
        if (message === 'Failed to load resource: net::ERR_FAILED' && remainingBlockedErrors > 0) {
            remainingBlockedErrors -= 1;
            return false;
        }

        return true;
    });
    expect(unexpectedConsoleErrors, 'Unexpected browser console errors').toEqual([]);
    expect(diagnostics?.pageErrors, 'Unexpected browser page errors').toEqual([]);
});

test('verifies canonical Cloud City public presentation and navigation', async ({ page }) => {
    const homeResponse = await page.goto(publicBaseURL, { waitUntil: 'domcontentloaded' });
    expect(homeResponse?.status()).toBe(200);
    await expect(page).toHaveURL(/^https:\/\/www\.cloudcityfestival\.com\/?$/);
    await expect(page).toHaveTitle(/Cloud City/i);
    await expect(page.getByRole('heading', { name: 'Cloud City', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Articles', exact: true })).toBeVisible();

    const blogResponse = await page.goto(new URL('/blog', page.url()).toString(), { waitUntil: 'domcontentloaded' });
    expect(blogResponse?.status()).toBe(200);
    await expect(page.getByRole('heading', { name: 'Articles', exact: true })).toBeVisible();

    const privacyResponse = await page.goto(new URL('/privacy-policy', page.url()).toString(), {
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
