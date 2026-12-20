import { getPublishedArticle } from '@/utils/api/published-articles';
import { getPost } from '@/utils/api/wp-actions';

jest.mock('@/utils/api/wp-actions', () => ({ getPost: jest.fn() }));

const article = {
    databaseId: 2179,
    slug: 'after-the-last-call',
    status: 'publish',
    title: 'After the Last Call—Post-Sober Parties and the Celebratory Lifestyle',
    date: '2026-12-10T00:00:00',
    content: '<p>Article content.</p>',
    excerpt: '<p>Hello</p><script>alert(1)</script>'
};

beforeEach(() => jest.clearAllMocks());

it('loads only the designated post and sanitizes its excerpt', async () => {
    (getPost as jest.Mock).mockResolvedValueOnce(article);
    const result = await getPublishedArticle();
    expect(getPost).toHaveBeenCalledWith('2179', 'DATABASE_ID');
    expect(result?.displayDate).toBe('December 10th, 2026');
    expect(result?.excerpt).toBe('<p>Hello</p>');
});

it.each([{}, { ...article, databaseId: 2180 }, { ...article, status: 'draft' }])(
    'does not return a missing, different, or unpublished post',
    async post => {
        (getPost as jest.Mock).mockResolvedValueOnce(post);
        await expect(getPublishedArticle()).resolves.toBeNull();
    }
);

it('rejects an incomplete response', async () => {
    (getPost as jest.Mock).mockResolvedValueOnce({ ...article, status: undefined });
    await expect(getPublishedArticle()).rejects.toThrow('Failed to fetch data');
});

it.each([undefined, null, 42, ''])('rejects missing or malformed article content %s', async content => {
    (getPost as jest.Mock).mockResolvedValueOnce({ ...article, content });
    await expect(getPublishedArticle()).rejects.toThrow('Failed to fetch data');
});
