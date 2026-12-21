import { render, screen } from '@testing-library/react';
import BlogArticlePage, { generateStaticParams } from '@/app/blog/[article]/page';
import { getPublishedArticle, getPublishedArticles } from '@/utils/api/published-articles';

jest.mock('@/utils/api/published-articles', () => ({ getPublishedArticle: jest.fn(), getPublishedArticles: jest.fn() }));
jest.mock('next/navigation', () => ({
    notFound: () => { throw new Error('NEXT_NOT_FOUND'); }
}));

const article = {
    databaseId: 2179, slug: 'after-the-last-call', title: 'After the Last Call',
    date: '2026-12-10T00:00:00Z', content: '<p>Celebrating together.</p><script>alert(1)</script>'
};
const renderArticle = (slug = article.slug) => BlogArticlePage({ params: Promise.resolve({ article: slug }) });

describe('blog/[article]/page', () => {
    beforeEach(() => jest.clearAllMocks());
    afterEach(() => jest.restoreAllMocks());

    it('generates routes for each eligible article on the first page', async () => {
        (getPublishedArticles as jest.Mock).mockResolvedValueOnce({
            articles: [article, { ...article, slug: 'another-article' }]
        });
        await expect(generateStaticParams()).resolves.toEqual([{ article: article.slug }, { article: 'another-article' }]);
    });

    it('continues the build when the provider is unavailable', async () => {
        (getPublishedArticles as jest.Mock).mockRejectedValueOnce(new Error('provider failure'));
        const error = jest.spyOn(console, 'error').mockImplementation(() => undefined);
        await expect(generateStaticParams()).resolves.toEqual([]);
        expect(error).toHaveBeenCalledWith('[blog/static-params] Article load failed (Error)');
    });

    it('returns not found for a missing or ineligible article', async () => {
        (getPublishedArticle as jest.Mock).mockResolvedValueOnce(null);
        await expect(renderArticle('another-article')).rejects.toThrow('NEXT_NOT_FOUND');
        expect(getPublishedArticle).toHaveBeenCalledWith('another-article');
    });

    it.each(['%61fter-the-last-call', 'party-%25F0%259F%258E%2589', 'a%2fb'])(
        'rejects unsafe or double-encoded route parameter %s', async slug => {
            await expect(renderArticle(slug)).rejects.toThrow('NEXT_NOT_FOUND');
            expect(getPublishedArticle).not.toHaveBeenCalled();
        }
    );

    it('opens a canonical encoded Unicode route', async () => {
        (getPublishedArticle as jest.Mock).mockResolvedValueOnce({ ...article, slug: 'party-🎉' });
        render(<>{await renderArticle('party-%F0%9F%8E%89')}</>);
        expect(getPublishedArticle).toHaveBeenCalledWith('party-🎉');
        expect(screen.getByText('Celebrating together.')).toBeInTheDocument();
        expect(screen.queryByText('alert(1)')).not.toBeInTheDocument();
    });

    it('shows a safe error when the lookup fails', async () => {
        (getPublishedArticle as jest.Mock).mockRejectedValueOnce(new Error('private provider detail'));
        const error = jest.spyOn(console, 'error').mockImplementation(() => undefined);
        render(<>{await renderArticle()}</>);
        expect(screen.getByRole('alert')).toHaveTextContent('Article is temporarily unavailable.');
        expect(screen.queryByText(/private provider detail/)).not.toBeInTheDocument();
        expect(error).toHaveBeenCalledWith('[blog/detail] Article load failed (Error)');
    });
});
