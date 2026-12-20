import type { Post } from '@data-types/types';

export const publishedArticleId = 2179;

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

export const isPublishedArticle = (post: Partial<Post> | null | undefined): boolean =>
    Boolean(
        post?.databaseId === publishedArticleId &&
        post.status === 'publish' &&
        articleSlug(post.slug) &&
        typeof post.title === 'string' &&
        post.title.trim()
    );
