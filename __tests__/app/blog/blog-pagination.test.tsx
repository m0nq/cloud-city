import { render, screen } from '@testing-library/react';
import BlogPage from '@/app/blog/page/[direction]/page';
import { getPublishedArticles } from '@/utils/api/published-articles';

jest.mock('@/utils/api/published-articles', () => ({ getPublishedArticles: jest.fn() }));
jest.mock('next/navigation', () => ({ notFound: () => { throw new Error('NEXT_NOT_FOUND'); } }));

const renderPage = (direction: string, searchParams: Record<string, string | string[] | undefined>) =>
    BlogPage({ params: Promise.resolve({ direction }), searchParams: Promise.resolve(searchParams) });

beforeEach(() => jest.clearAllMocks());
afterEach(() => jest.restoreAllMocks());

it('loads the requested page and offers navigation in both directions', async () => {
    (getPublishedArticles as jest.Mock).mockResolvedValueOnce({
        articles: [], pageInfo: { hasPreviousPage: true, startCursor: 'start', hasNextPage: true, endCursor: 'end' }
    });
    render(<>{await renderPage('next', { after: 'cursor' })}</>);
    expect(getPublishedArticles).toHaveBeenCalledWith({ after: 'cursor' });
    expect(screen.getByRole('link', { name: 'Newer articles' })).toHaveAttribute('href', '/blog/page/previous?before=start');
    expect(screen.getByRole('link', { name: 'Older articles' })).toHaveAttribute('href', '/blog/page/next?after=end');
});

it('shows a safe error and logs only the failure category when the page load fails', async () => {
    (getPublishedArticles as jest.Mock).mockRejectedValueOnce(new Error('private provider detail'));
    const error = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    render(<>{await renderPage('next', { after: 'cursor' })}</>);
    expect(screen.getByRole('alert')).toHaveTextContent('Articles are temporarily unavailable.');
    expect(error).toHaveBeenCalledWith('[blog/pagination] Article load failed (Error)');
});

it.each([
    ['unknown', { after: 'cursor' }],
    ['next', {}],
    ['next', { after: ['one', 'two'] }],
    ['next', { after: 'one', before: 'two' }],
    ['previous', { before: '' }],
    ['previous', { before: 'x'.repeat(1025) }]
])('rejects invalid pagination input', async (direction, searchParams) => {
    await expect(renderPage(direction as string, searchParams as Record<string, string>)).rejects.toThrow('NEXT_NOT_FOUND');
    expect(getPublishedArticles).not.toHaveBeenCalled();
});
