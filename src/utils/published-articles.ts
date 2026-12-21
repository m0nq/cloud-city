import type { ArticlePost } from '@data-types/types';

export const articleSlug = (value: unknown): string | null => {
    if (typeof value !== 'string') return null;
    try {
        const slug = decodeURIComponent(value);
        return slug !== '.' && slug !== '..' && !/[/\\?#%\u0000-\u0020\u007f-\u009f\p{Cs}]/u.test(slug) && slug.length > 0
            ? slug
            : null;
    } catch {
        return null;
    }
};

export const isPublishedArticle = (post: Partial<ArticlePost> | null | undefined): boolean =>
    Boolean(
        post && Number.isInteger(post.databaseId) && (post.databaseId || 0) > 0 &&
        post.status === 'publish' && post.hasPassword === false &&
        articleSlug(post.slug) &&
        (typeof post.title === 'string' || post.title === null) &&
        Array.isArray(post.categories?.nodes) && post.categories.nodes.some(term => term?.slug === 'blog') &&
        Array.isArray(post.tags?.nodes) && post.tags.nodes.some(term => term?.slug === 'cloud-city')
    );
