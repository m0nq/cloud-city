import { render, screen } from '@testing-library/react';
import BlogPage from '@/app/blog/page';
import { getPost } from '@/utils/api/wp-actions';

jest.mock('@/utils/api/wp-actions', () => ({ getPost: jest.fn() }));
jest.mock('next/link', () => ({
    __esModule: true,
    default: ({ href, children }: any) => <a href={href}>{children}</a>
}));

const article = {
    databaseId: 2179,
    slug: 'after-the-last-call',
    status: 'publish',
    title: 'After the Last Call—Post-Sober Parties and the Celebratory Lifestyle',
    date: '2026-12-10T00:00:00Z',
    content: '<p>Article content.</p>',
    excerpt: '<p>Celebrating together.</p>'
};

describe('blog/page', () => {
    beforeEach(() => jest.clearAllMocks());

    it('links the designated published article', async () => {
        (getPost as jest.Mock).mockResolvedValueOnce(article);
        render(<>{await BlogPage()}</>);
        expect(screen.getByRole('link', { name: /After the Last Call/ })).toHaveAttribute('href', '/blog/after-the-last-call');
        expect(screen.getAllByRole('link')).toHaveLength(1);
    });

    it.each([{}, { ...article, status: 'draft' }, { ...article, databaseId: 2180 }])(
        'shows the empty state for an ineligible post',
        async post => {
            (getPost as jest.Mock).mockResolvedValueOnce(post);
            render(<>{await BlogPage()}</>);
            expect(screen.getByText('Soon...')).toBeInTheDocument();
            expect(screen.queryByRole('link')).not.toBeInTheDocument();
        }
    );

    it('shows an accessible error without provider details', async () => {
        (getPost as jest.Mock).mockRejectedValueOnce(new Error('private provider detail'));
        render(<>{await BlogPage()}</>);
        expect(screen.getByRole('alert')).toHaveTextContent('Articles are temporarily unavailable.');
        expect(screen.queryByText(/private provider detail/)).not.toBeInTheDocument();
    });

    it('keeps editorial excerpt links outside the article link', async () => {
        (getPost as jest.Mock).mockResolvedValueOnce({
            ...article,
            excerpt: '<p>Read <a href="https://example.com">the source</a>.</p>'
        });
        const { container } = render(<>{await BlogPage()}</>);
        expect(screen.getByRole('link', { name: /After the Last Call/ })).toHaveAttribute('href', '/blog/after-the-last-call');
        expect(screen.getByRole('link', { name: 'the source' }).closest('a a')).toBeNull();
        expect(container.querySelector('a a')).toBeNull();
    });
});
