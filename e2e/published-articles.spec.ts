import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { resolveAliasedEnv } from '../scripts/env-alias';

for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 }
]) {
    test(`opens multiple published articles at ${viewport.width}px`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await page.goto('/blog');
        await expect(page.getByRole('heading', { name: 'Articles', exact: true })).toBeVisible();
        const first = page.getByRole('link', { name: /After the Last Call/ });
        const second = page.getByRole('link', { name: 'Synthetic Other Article' });
        await expect(first).toHaveAttribute('href', '/blog/synthetic-after-the-last-call-%F0%9F%8E%89');
        await expect(second).toHaveAttribute('href', '/blog/synthetic-other-article');
        await expect(page.getByRole('link', { name: 'Synthetic source' })).toHaveCount(3);
        await expect(page.getByRole('link', { name: /Synthetic Unrelated Article/ })).toHaveCount(0);
        const firstCard = page.locator('article').filter({ has: page.getByRole('heading', { name: /After the Last Call/ }) });
        await firstCard.getByRole('link', { name: /December 10th, 2026/ }).click();
        await expect(page.getByRole('heading', { name: /After the Last Call/, level: 1 })).toBeVisible();
        await page.goto('/blog');
        const accessibility = await new AxeBuilder({ page })
            .include('section')
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
            .analyze();
        expect(accessibility.violations).toEqual([]);
        await first.focus();
        await page.keyboard.press('Enter');
        await expect(page.getByRole('heading', { name: /After the Last Call/, level: 1 })).toBeVisible();
        await expect(page.getByText('Synthetic designated article detail.')).toBeVisible();
        await page.goto('/blog');
        await second.click();
        await expect(page.getByRole('heading', { name: 'Synthetic Other Article', level: 1 })).toBeVisible();
        await expect(page.getByText('Synthetic second article detail.')).toBeVisible();
        await page.goto('/blog');
        await page.getByRole('link', { name: 'Untitled article' }).click();
        await expect(page.getByRole('heading', { name: 'Untitled article', level: 1 })).toBeVisible();
        await expect(page.getByText('Synthetic untitled article detail.')).toBeVisible();
    });
}

test('returns not found for ineligible or missing article slugs', async ({ page }) => {
    for (const slug of ['synthetic-unrelated-article', 'synthetic-draft', 'synthetic-event-article', 'synthetic-protected', 'missing-article']) {
        const response = await page.goto(`/blog/${slug}`);
        expect([200, 404]).toContain(response?.status());
        await expect(page.getByText('Article not found')).toBeVisible();
        await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();
    }
});

test('navigates older and newer article pages', async ({ page, request }) => {
    const fixture = resolveAliasedEnv(process.env, 'CC_FIXTURE_URL', 'CLO140_FIXTURE_URL', 'http://127.0.0.1:4318');
    try {
        expect((await request.post(`${fixture}/__cc_fixture/state/articles-paged`)).ok()).toBe(true);
        await page.goto('/blog/page/next?after=article-99');
        await expect(page.getByRole('link', { name: 'Synthetic Archive 98' })).toBeVisible();
        await page.getByRole('link', { name: 'Newer articles' }).click();
        await expect(page.getByRole('link', { name: 'Synthetic Other Article' })).toBeVisible();
        await page.getByRole('link', { name: 'Older articles' }).click();
        const archived = page.getByRole('link', { name: 'Synthetic Archive 98' });
        await expect(archived).toBeVisible();
        await archived.click();
        await expect(page.getByRole('heading', { name: 'Synthetic Archive 98', level: 1 })).toBeVisible();
        await expect(page.getByText('Synthetic archive detail 98.')).toBeVisible();
    } finally {
        await request.post(`${fixture}/__cc_fixture/state/populated`);
    }
});
