import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 }
]) {
    test(`opens the designated published article at ${viewport.width}px`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await page.goto('/blog');
        await expect(page.getByRole('heading', { name: 'Articles', exact: true })).toBeVisible();
        const article = page.getByRole('link', { name: /After the Last Call/ });
        await expect(article).toHaveAttribute('href', '/blog/synthetic-after-the-last-call-%F0%9F%8E%89');
        await expect(page.getByRole('link', { name: 'Synthetic source' })).toBeVisible();
        await expect(page.getByRole('link', { name: /Synthetic Other Article/ })).toHaveCount(0);
        const accessibility = await new AxeBuilder({ page })
            .include('section')
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
            .analyze();
        expect(accessibility.violations).toEqual([]);
        await article.focus();
        await page.keyboard.press('Enter');
        await expect(page.getByRole('heading', { name: /After the Last Call/, level: 1 })).toBeVisible();
        await expect(page.getByText('Synthetic designated article detail.')).toBeVisible();
    });
}

test('returns not found for other article slugs', async ({ page }) => {
    for (const slug of ['synthetic-other-article', 'missing-article']) {
        const response = await page.goto(`/blog/${slug}`);
        expect([200, 404]).toContain(response?.status());
        await expect(page.getByText('Article not found')).toBeVisible();
        await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();
        await expect(page.getByText('Synthetic designated article detail.')).toHaveCount(0);
    }
});
