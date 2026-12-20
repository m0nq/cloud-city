import { render, screen } from '@testing-library/react';
import BlogArticlePage, { generateStaticParams } from '@/app/blog/[article]/page';
import { getPost } from '@/utils/api/wp-actions';

jest.mock('@/utils/api/wp-actions', () => ({ getPost: jest.fn() }));
jest.mock('next/navigation', () => ({
    notFound: () => { throw new Error('NEXT_NOT_FOUND'); }
}));

const article = {
    databaseId: 2179,
    slug: 'after-the-last-call',
    status: 'publish',
    title: 'After the Last Call—Post-Sober Parties and the Celebratory Lifestyle',
    date: '2026-12-10T00:00:00Z',
    content: '<p>Celebrating together.</p><script>alert(1)</script>'
};

const renderArticle = (slug = article.slug) =>
    BlogArticlePage({ params: Promise.resolve({ article: slug }) });

describe('blog/[article]/page', () => {
    beforeEach(() => jest.clearAllMocks());

    it('generates only the designated article route', async () => {
        (getPost as jest.Mock).mockResolvedValueOnce(article);
        await expect(generateStaticParams()).resolves.toEqual([{ article: article.slug }]);
    });

    it('continues the build when the provider is unavailable', async () => {
        (getPost as jest.Mock).mockRejectedValueOnce(new Error('provider failure'));
        await expect(generateStaticParams()).resolves.toEqual([]);
    });

    it.each([{}, { ...article, status: 'draft' }, { ...article, databaseId: 2180 }])(
        'returns not found for ineligible posts',
        async post => {
            (getPost as jest.Mock).mockResolvedValueOnce(post);
            await expect(renderArticle()).rejects.toThrow('NEXT_NOT_FOUND');
        }
    );

    it('returns not found for other slugs', async () => {
        (getPost as jest.Mock).mockResolvedValueOnce(article);
        await expect(renderArticle('another-article')).rejects.toThrow('NEXT_NOT_FOUND');
    });

    it('rejects a route parameter that is still percent encoded', async () => {
        await expect(renderArticle('%61fter-the-last-call')).rejects.toThrow('NEXT_NOT_FOUND');
        expect(getPost).not.toHaveBeenCalled();
    });

    it('opens a canonical encoded Unicode route parameter', async () => {
        (getPost as jest.Mock).mockResolvedValueOnce({ ...article, slug: 'party-🎉' });
        render(<>{await renderArticle('party-%F0%9F%8E%89')}</>);
        expect(screen.getByRole('heading', { name: article.title })).toBeInTheDocument();
    });

    it('rejects a double-encoded Unicode route parameter', async () => {
        await expect(renderArticle('party-%25F0%259F%258E%2589')).rejects.toThrow('NEXT_NOT_FOUND');
        expect(getPost).not.toHaveBeenCalled();
    });

    it('renders the matching published article', async () => {
        (getPost as jest.Mock).mockResolvedValueOnce(article);
        render(<>{await renderArticle()}</>);
        expect(screen.getByRole('heading', { name: article.title })).toBeInTheDocument();
        expect(screen.getByText('Celebrating together.')).toBeInTheDocument();
        expect(screen.queryByText('alert(1)')).not.toBeInTheDocument();
    });

    it('shows a safe error when the lookup fails', async () => {
        (getPost as jest.Mock).mockRejectedValueOnce(new Error('private provider detail'));
        render(<>{await renderArticle()}</>);
        expect(screen.getByRole('alert')).toHaveTextContent('Article is temporarily unavailable.');
        expect(screen.queryByText(/private provider detail/)).not.toBeInTheDocument();
    });
});
