import { getPublishedArticle, getPublishedArticles } from '@/utils/api/published-articles';
import { getArticleBySlug, getArticleList } from '@/utils/api/wp-actions';

jest.mock('@/utils/api/wp-actions', () => ({ getArticleBySlug: jest.fn(), getArticleList: jest.fn() }));

const article = {
    databaseId: 2179, slug: 'after-the-last-call', status: 'publish', hasPassword: false,
    title: 'After the Last Call', date: '2026-12-10T00:00:00',
    content: '<p>Article content.</p>', excerpt: '<p>Hello</p><script>alert(1)</script>',
    categories: { nodes: [{ name: 'Blog', slug: 'blog' }] },
    tags: { nodes: [{ name: 'Cloud City', slug: 'cloud-city' }] }
};
const second = { ...article, databaseId: 2180, slug: 'another-article', title: 'Another Article' };
const pageInfo = { hasNextPage: true, endCursor: 'end', hasPreviousPage: false, startCursor: 'start' };

beforeEach(() => jest.resetAllMocks());

it('returns all eligible articles and preserves pagination without loading their full content', async () => {
    (getArticleList as jest.Mock).mockResolvedValueOnce({
        nodes: [article, second, { ...article, status: 'draft' }, { ...article, tags: { nodes: [] } }], pageInfo
    });
    const result = await getPublishedArticles({ after: 'cursor' });
    expect(getArticleList).toHaveBeenCalledWith({ after: 'cursor' });
    expect(result.articles.map(post => post.slug)).toEqual(['after-the-last-call', 'another-article']);
    expect(result.articles[0].excerpt).toBe('<p>Hello</p>');
    expect(result.articles[0].displayDate).toBe('December 10th, 2026');
    expect(result.pageInfo).toEqual(pageInfo);
});

it('looks up each article by its slug and checks its eligibility', async () => {
    (getArticleBySlug as jest.Mock).mockResolvedValueOnce(second);
    await expect(getPublishedArticle('another-article')).resolves.toMatchObject({ slug: 'another-article', databaseId: 2180 });
    expect(getArticleBySlug).toHaveBeenCalledWith('another-article');
});

it('preserves decoded WordPress titles as text in both views', async () => {
    const titled = { ...article, title: 'Dance & Listen — ’ <studio>' };
    (getArticleList as jest.Mock).mockResolvedValueOnce({ nodes: [titled], pageInfo });
    (getArticleBySlug as jest.Mock).mockResolvedValueOnce(titled);
    expect((await getPublishedArticles()).articles[0].title).toBe(titled.title);
    expect((await getPublishedArticle(titled.slug))?.title).toBe(titled.title);
});

it('gives untitled posts a fallback and excludes password protected posts', async () => {
    const untitled = { ...article, title: null };
    const protectedPost = { ...article, hasPassword: true, title: null, date: null, categories: null, tags: null };
    (getArticleList as jest.Mock).mockResolvedValueOnce({ nodes: [untitled, protectedPost, second], pageInfo });
    expect((await getPublishedArticles()).articles.map(post => [post.slug, post.title])).toEqual([
        [article.slug, 'Untitled article'], [second.slug, second.title]
    ]);
    (getArticleBySlug as jest.Mock).mockResolvedValueOnce(untitled).mockResolvedValueOnce(protectedPost);
    await expect(getPublishedArticle(article.slug)).resolves.toMatchObject({ title: 'Untitled article', content: article.content });
    await expect(getPublishedArticle(article.slug)).resolves.toBeNull();
});

it.each([null, { ...article, status: 'draft' }, { ...article, tags: { nodes: [] } },
    { ...article, categories: { nodes: [] } }, { ...article, slug: 'different' }])(
    'rejects missing, unrelated, or unpublished detail', async post => {
        (getArticleBySlug as jest.Mock).mockResolvedValueOnce(post);
        await expect(getPublishedArticle('after-the-last-call')).resolves.toBeNull();
    }
);

it.each([undefined, null, 42, ''])('rejects malformed article content %s', async content => {
    (getArticleBySlug as jest.Mock).mockResolvedValueOnce({ ...article, content });
    await expect(getPublishedArticle('after-the-last-call')).rejects.toThrow('Failed to fetch data');
});

it.each([{ ...article, status: undefined }, { ...article, hasPassword: undefined }, { ...article, tags: undefined }, { ...article, date: null }, null])(
    'treats incomplete provider records as an error', async post => {
        (getArticleList as jest.Mock).mockResolvedValueOnce({ nodes: [post], pageInfo });
        await expect(getPublishedArticles()).rejects.toThrow('Failed to fetch data');
        (getArticleBySlug as jest.Mock).mockResolvedValueOnce(post);
        if (post !== null) await expect(getPublishedArticle('after-the-last-call')).rejects.toThrow('Failed to fetch data');
    }
);
