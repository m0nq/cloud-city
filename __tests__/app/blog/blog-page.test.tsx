import { render, screen, within } from '@testing-library/react';
import BlogPage from '@/app/blog/page';
import { getPublishedArticles } from '@/utils/api/published-articles';

jest.mock('@/utils/api/published-articles', () => ({ getPublishedArticles: jest.fn() }));
jest.mock('next/link', () => ({
    __esModule: true,
    default: ({ href, children }: any) => <a href={href}>{children}</a>
}));

const article = {
    databaseId: 2179, slug: 'after-the-last-call', title: 'After the Last Call',
    displayDate: 'December 10th, 2026',
    featuredImage: { node: { sourceUrl: 'https://example.com/article.jpg', altText: 'Article image' } },
    excerpt: '<p>Read <a href="https://example.com">the source</a>.</p>'
};
const pageInfo = { hasNextPage: true, endCursor: 'end', hasPreviousPage: false, startCursor: 'start' };

describe('blog/page', () => {
    beforeEach(() => jest.clearAllMocks());
    afterEach(() => jest.restoreAllMocks());

    it('links each published article and offers the next page', async () => {
        (getPublishedArticles as jest.Mock).mockResolvedValueOnce({
            articles: [article, { ...article, databaseId: 2180, slug: 'another-article', title: 'Another Article' }], pageInfo
        });
        const { container } = render(<>{await BlogPage()}</>);
        const firstCard = within(container.querySelector('article') as HTMLElement);
        expect(screen.getByRole('link', { name: 'After the Last Call' })).toHaveAttribute('href', '/blog/after-the-last-call');
        expect(firstCard.getByRole('link', { name: 'Article image' })).toHaveAttribute('href', '/blog/after-the-last-call');
        expect(firstCard.getByRole('link', { name: /December 10th, 2026/ })).toHaveAttribute('href', '/blog/after-the-last-call');
        expect(screen.getByRole('link', { name: 'Another Article' })).toHaveAttribute('href', '/blog/another-article');
        expect(screen.getByRole('link', { name: 'Older articles' })).toHaveAttribute('href', '/blog/page/next?after=end');
        expect(container.querySelector('a a')).toBeNull();
        expect(screen.getAllByRole('link', { name: 'the source' })).toHaveLength(2);
    });

    it('shows an empty state for an empty feed', async () => {
        (getPublishedArticles as jest.Mock).mockResolvedValueOnce({ articles: [], pageInfo });
        render(<>{await BlogPage()}</>);
        expect(screen.getByText('Soon...')).toBeInTheDocument();
    });

    it('shows an accessible error without provider details', async () => {
        (getPublishedArticles as jest.Mock).mockRejectedValueOnce(new Error('private provider detail'));
        const error = jest.spyOn(console, 'error').mockImplementation(() => undefined);
        render(<>{await BlogPage()}</>);
        expect(screen.getByRole('alert')).toHaveTextContent('Articles are temporarily unavailable.');
        expect(screen.queryByText(/private provider detail/)).not.toBeInTheDocument();
        expect(error).toHaveBeenCalledWith('[blog/list] Article load failed (Error)');
    });
});
