import { articleSlug, isPublishedArticle } from '@/utils/published-articles';

it('accepts only the designated published WordPress article', () => {
    const article = {
        databaseId: 2179,
        slug: 'after-the-last-call',
        status: 'publish',
        title: 'After the Last Call—Post-Sober Parties and the Celebratory Lifestyle'
    };
    expect(isPublishedArticle(article)).toBe(true);
    expect(isPublishedArticle({ ...article, databaseId: 2180 })).toBe(false);
    expect(isPublishedArticle({ ...article, status: 'draft' })).toBe(false);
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
