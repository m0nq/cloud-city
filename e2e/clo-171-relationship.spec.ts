import { expect, Page, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const fixtureURL = process.env.CLO140_FIXTURE_URL || 'http://127.0.0.1:4318';

const localHosts = new Set(['127.0.0.1', 'localhost']);

const isExternalRequest = (url: string) => {
    const parsed = new URL(url);
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && !localHosts.has(parsed.hostname);
};

const setFixtureState = async (state: 'empty' | 'populated' | 'delayed' | 'failed') => {
    const response = await fetch(`${fixtureURL}/__clo140/state/${state}`);
    expect(response.ok).toBeTruthy();
};

const relationshipSection = (page: Page) => page.locator('section[aria-labelledby="join-title"]');

test.beforeEach(async ({ page }) => {
    await page.route('**/*', async route => {
        if (isExternalRequest(route.request().url())) {
            await route.abort();
            return;
        }

        await route.continue();
    });
    await setFixtureState('empty');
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
        const primaryCTA = relationship.getByRole('link', { name: 'Follow on Partiful' });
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

test('supports keyboard disclosure, accessible form validation, and stable geometry', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    const relationship = relationshipSection(page);
    const primaryCTA = relationship.getByRole('link', { name: 'Follow on Partiful' });
    const disclosure = relationship.getByText('Prefer email updates?', { exact: true });
    const ornament = relationship.locator('div[aria-hidden="true"]').first();
    const before = await ornament.boundingBox();

    await primaryCTA.focus();
    await expect(primaryCTA).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(disclosure).toBeFocused();
    await page.keyboard.press('Enter');

    await expect(relationship.locator('details')).toHaveAttribute('open', '');
    await expect(relationship.getByLabel('First Name')).toHaveAttribute('aria-required', 'true');
    await expect(relationship.getByLabel('Email')).toHaveAttribute('aria-required', 'true');
    const after = await ornament.boundingBox();
    expect(after?.width).toBeCloseTo(before?.width || 0, 0);

    await relationship.getByRole('button', { name: 'Subscribe' }).click();
    await expect(relationship.getByText('Gotta name...?')).toHaveAttribute('role', 'alert');
    await expect(relationship.getByLabel('First Name')).toHaveAttribute('aria-invalid', 'true');
    await expect(relationship.getByLabel('First Name')).toHaveAttribute('aria-describedby', 'firstName-error');
    await expect(relationship.getByText("We'll need an valid email")).toHaveAttribute('role', 'alert');
    await expect(relationship.getByLabel('Email')).toHaveAttribute('aria-describedby', 'email-error');
});

test('keeps Original 01 motion contracts and accessibility media safeguards', async ({ page }) => {
    await page.goto('/');
    const relationship = relationshipSection(page);
    const primaryCTA = relationship.getByRole('link', { name: 'Follow on Partiful' });
    const arrow = primaryCTA.locator('svg').first();
    const glint = primaryCTA.locator('span[aria-hidden="true"] > span').first();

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

test('keeps synthetic event states distinct and visitor-readable', async ({ page }) => {
    const events = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Events' }) });

    await setFixtureState('empty');
    await page.goto('/');
    await expect(events.getByRole('heading', { name: 'No upcoming events' })).toBeVisible();
    await expect(events.getByRole('link', { name: 'Follow us on Partiful' })).toHaveAttribute('href', /partiful\.com/);

    await setFixtureState('populated');
    await page.reload();
    await expect(events.getByRole('heading', { name: 'Synthetic Cloud City Gathering' })).toBeVisible();
    await expect(events.getByRole('heading', { name: 'No upcoming events' })).not.toBeVisible();

    await setFixtureState('failed');
    await page.reload();
    await expect(
        events.getByText('There was a problem loading the events. Reload the page to try again.')
    ).toBeVisible();

    await setFixtureState('delayed');
    await page.reload();
    await expect(events.locator('div.animate-pulse').first()).toBeVisible();
    await expect(events.getByRole('heading', { name: 'Synthetic Cloud City Gathering' })).toBeVisible({
        timeout: 5_000
    });
});

test('reports no unreviewed serious or critical axe violations on the homepage', async ({ page }) => {
    await page.goto('/');
    const results = await new AxeBuilder({ page }).exclude('footer').analyze();
    const seriousOrCritical = results.violations.filter(violation =>
        ['serious', 'critical'].includes(violation.impact || '')
    );

    expect(seriousOrCritical, seriousOrCritical.map(violation => violation.id).join(', ')).toEqual([]);
});

test('does not submit or navigate to external systems during the safe browser slice', async ({ page }) => {
    const externalResponses: string[] = [];
    page.on('response', response => {
        const request = response.request();
        if (isExternalRequest(request.url())) {
            externalResponses.push(request.url());
        }
    });
    page.on('request', request => {
        if (isExternalRequest(request.url())) {
            expect(request.isNavigationRequest()).toBeFalsy();
        }
    });

    await page.goto('/');
    const relationship = relationshipSection(page);
    const disclosure = relationship.getByText('Prefer email updates?', { exact: true });
    await disclosure.focus();
    await page.keyboard.press('Enter');
    await expect(relationship.locator('details')).toHaveAttribute('open', '');

    // External requests are aborted by the route guard; no external response may complete.
    expect(externalResponses).toEqual([]);
    await expect(page).toHaveURL(/127\.0\.0\.1:3417/);
});
