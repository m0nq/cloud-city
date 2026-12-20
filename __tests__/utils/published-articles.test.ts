import { articleSlug, isPublishedArticle } from '@/utils/published-articles';

const article = {
    databaseId: 2179,
    slug: 'after-the-last-call',
    status: 'publish',
    hasPassword: false,
    title: 'After the Last Call',
    categories: { nodes: [{ name: 'Blog', slug: 'blog' }] },
    tags: { nodes: [{ name: 'Cloud City', slug: 'cloud-city' }] }
};

it('accepts every published article with the Cloud City tag and Blog category', () => {
    expect(isPublishedArticle(article)).toBe(true);
    expect(isPublishedArticle({ ...article, databaseId: 2180, slug: 'another-article' })).toBe(true);
    expect(isPublishedArticle({ ...article, status: 'draft' })).toBe(false);
    expect(isPublishedArticle({ ...article, title: null })).toBe(true);
    expect(isPublishedArticle({ ...article, hasPassword: true })).toBe(false);
    expect(isPublishedArticle({ ...article, tags: { nodes: [{ name: 'Other', slug: 'other' }] } })).toBe(false);
    expect(isPublishedArticle({ ...article, categories: { nodes: [{ name: 'Events', slug: 'events' }] } })).toBe(false);
});

describe('articleSlug', () => {
    it.each(['party-%f0%9f%8e%89', 'party-🎉'])('accepts a WordPress Unicode slug %s', value => {
        expect(articleSlug(value)).toBe('party-🎉');
    });

    it.each(['', '.', '..', 'a/b', 'a%2fb', 'a%5cb', 'a%3fb', 'a%23b', 'a%00b', '%252f', '%zz'])(
        'rejects unsafe path segment %s',
        value => expect(articleSlug(value)).toBeNull()
    );
});
