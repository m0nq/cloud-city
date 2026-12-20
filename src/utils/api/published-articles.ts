import moment from 'moment';

import type { CursorInfo, PageInfo, Post } from '@data-types/types';
import { getArticleBySlug, getArticleList } from '@utils/api/wp-actions';
import { sanitizeContent } from '@utils/html-sanitizer';
import { articleSlug, isPublishedArticle } from '@utils/published-articles';

export type PublishedArticle = Post & { displayDate: string };

// WPGraphQL returns rendered titles as text. React escapes them at the point of display.
const isUnavailableArticle = (post: Post): boolean =>
    post?.hasPassword === true || post?.title === null || (typeof post?.title === 'string' && !post.title.trim());

const validateArticle = (post: Post): void => {
    if (
        !post || typeof post !== 'object' ||
        !Number.isInteger(post.databaseId) || post.databaseId <= 0 ||
        typeof post.slug !== 'string' || typeof post.status !== 'string' || typeof post.hasPassword !== 'boolean' ||
        typeof post.title !== 'string' || typeof post.date !== 'string' ||
        (post.excerpt != null && typeof post.excerpt !== 'string') ||
        !Array.isArray(post.categories?.nodes) || !Array.isArray(post.tags?.nodes)
    ) {
        throw new Error('Failed to fetch data');
    }
};

const prepareArticle = (post: Post): PublishedArticle => {
    const date = moment.parseZone(post.date);
    if (!date.isValid()) throw new Error('Failed to fetch data');
    return {
        ...post,
        excerpt: sanitizeContent(post.excerpt || ''),
        displayDate: date.format('MMMM Do, YYYY')
    };
};

export const getPublishedArticles = async (
    cursor?: CursorInfo
): Promise<{ articles: PublishedArticle[]; pageInfo: PageInfo }> => {
    const { nodes, pageInfo } = await getArticleList(cursor);
    const available = nodes.filter(post => {
        if (isUnavailableArticle(post)) return false;
        validateArticle(post);
        return isPublishedArticle(post);
    });
    return {
        articles: available.map(prepareArticle),
        pageInfo
    };
};

export const getPublishedArticle = async (slug: string): Promise<PublishedArticle | null> => {
    const post = await getArticleBySlug(slug);
    if (!post || isUnavailableArticle(post)) return null;
    validateArticle(post);
    if (!isPublishedArticle(post) || articleSlug(post.slug) !== slug) return null;
    if (typeof post.content !== 'string' || !post.content.trim()) throw new Error('Failed to fetch data');
    return prepareArticle(post);
};
