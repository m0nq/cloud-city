import { expect, Page, test } from '@playwright/test';

const fixtureURL = process.env.CC_FIXTURE_URL || 'http://127.0.0.1:4318';
const localHosts = new Set(['127.0.0.1', 'localhost']);

type AnalyticsEvidence = {
    attempted: string[];
    completed: string[];
    failed: string[];
};

const isExternalRequest = (value: string) => {
    const url = new URL(value);
    return (url.protocol === 'http:' || url.protocol === 'https:') && !localHosts.has(url.hostname);
};

const isAnalyticsRequest = (value: string) => {
    const url = value.toLowerCase();
    return url.includes('googletagmanager.com') ||
        url.includes('google-analytics.com') ||
        url.includes('analytics.google.com') ||
        url.includes('/g/collect');
};

const installControlledInterception = async (page: Page): Promise<AnalyticsEvidence> => {
    const evidence: AnalyticsEvidence = {
        attempted: [],
        completed: [],
        failed: []
    };

    page.on('request', request => {
        if (isAnalyticsRequest(request.url())) {
            evidence.attempted.push(request.url());
        }
    });
    page.on('response', response => {
        if (isAnalyticsRequest(response.url())) {
            evidence.completed.push(response.url());
        }
    });
    page.on('requestfailed', request => {
        if (isAnalyticsRequest(request.url())) {
            evidence.failed.push(request.url());
        }
    });

    await page.route('**/*', async route => {
        if (isExternalRequest(route.request().url())) {
            await route.abort();
            return;
        }

        await route.continue();
    });

    return evidence;
};

const setSignupState = async (state: 'success' | 'failure') => {
    const response = await fetch(`${fixtureURL}/__cc_fixture/signup-state/${state}`);
    expect(response.ok).toBeTruthy();
};

const signupRelationship = (page: Page) => page.locator('section[aria-labelledby="join-title"]');

const expectNoAnalytics = (evidence: AnalyticsEvidence) => {
    expect(evidence.attempted, 'analytics request attempts').toEqual([]);
    expect(evidence.completed, 'successful analytics requests').toEqual([]);
};

test('blocks optional analytics in a fresh context while preserving success, navigation, and confirmation', async ({ browser }) => {
    await setSignupState('success');
    const context = await browser.newContext();
    const page = await context.newPage();
    const evidence = await installControlledInterception(page);

    try {
        await page.goto('/');
        const relationship = signupRelationship(page);
        await expect(relationship).toBeVisible();
        expect((await context.cookies()).filter(cookie => cookie.name.startsWith('_ga'))).toEqual([]);

        await relationship.getByText('Prefer email updates?', { exact: true }).click();
        await relationship.getByLabel('Email').fill('synthetic-success@example.invalid');
        await relationship.getByRole('button', { name: 'Subscribe' }).click();
        await expect(relationship.getByRole('status')).toHaveText(/Check your email to confirm your subscription/i);

        await page.getByRole('link', { name: 'Articles' }).click();
        await expect(page).toHaveURL(/\/blog\/?$/);

        await page.goto('/newsletter/confirmation?token=synthetic-confirmation-token', {
            referer: 'http://127.0.0.1:3417/'
        });
        await expect(page.getByRole('heading', { name: 'Check your inbox' })).toBeVisible();
        expect(page.url()).toContain('token=synthetic-confirmation-token');
        expect(await page.evaluate(() => document.referrer)).toBe('http://127.0.0.1:3417/');

        await page.goto('/');
        const outboundLink = signupRelationship(page).getByRole('link', { name: 'Follow us on Partiful' });
        await expect(outboundLink).toHaveAttribute('href', 'https://partiful.com/u/DP5LUHhnO6h071bspIY6');
        expect((await context.cookies()).filter(cookie => cookie.name.startsWith('_ga'))).toEqual([]);
        expectNoAnalytics(evidence);
    } finally {
        await context.close();
    }
});

test('blocks optional analytics in a returning context while preserving failure recovery and cookies', async ({ browser }) => {
    await setSignupState('failure');
    const context = await browser.newContext();
    await context.addCookies([
        {
            name: '_ga',
            value: 'GA1.1.synthetic',
            domain: '127.0.0.1',
            path: '/',
            expires: Math.floor(Date.now() / 1000) + 3600
        },
        {
            name: '_ga_JBTW9H18QY',
            value: 'GS1.1.synthetic',
            domain: '127.0.0.1',
            path: '/',
            expires: Math.floor(Date.now() / 1000) + 3600
        }
    ]);
    const beforeCookies = await context.cookies();
    const page = await context.newPage();
    const evidence = await installControlledInterception(page);

    try {
        await page.goto('/');
        const relationship = signupRelationship(page);
        await relationship.getByText('Prefer email updates?', { exact: true }).click();
        await relationship.getByLabel('Email').fill('synthetic-failure@example.invalid');
        await relationship.getByRole('button', { name: 'Subscribe' }).click();
        await expect(relationship.getByRole('alert')).toHaveText("That didn't work for some reason. Try again.");

        const afterCookies = await context.cookies();
        expect(afterCookies.filter(cookie => cookie.name.startsWith('_ga'))).toEqual(
            beforeCookies.filter(cookie => cookie.name.startsWith('_ga'))
        );
        expectNoAnalytics(evidence);
    } finally {
        await context.close();
    }
});
