import moment from 'moment';

import type { ArticlePost, CursorInfo, PageInfo, Post } from '@data-types/types';
import { getArticleBySlug, getArticleList } from '@utils/api/wp-actions';
import { sanitizeContent } from '@utils/html-sanitizer';
import { articleSlug, isPublishedArticle } from '@utils/published-articles';

export type PublishedArticle = Post & { displayDate: string };

const validateArticle = (post: ArticlePost): void => {
    if (
        !post || typeof post !== 'object' ||
        !Number.isInteger(post.databaseId) || post.databaseId <= 0 ||
        typeof post.slug !== 'string' || typeof post.status !== 'string' || typeof post.hasPassword !== 'boolean' ||
        (typeof post.title !== 'string' && post.title !== null) || typeof post.date !== 'string' ||
        (post.excerpt != null && typeof post.excerpt !== 'string') ||
        !Array.isArray(post.categories?.nodes) || !Array.isArray(post.tags?.nodes)
    ) {
        throw new Error('Failed to fetch data');
    }
};

const prepareArticle = (post: ArticlePost): PublishedArticle => {
    const date = moment.parseZone(post.date);
    if (!date.isValid()) throw new Error('Failed to fetch data');
    return {
        ...post,
        title: post.title?.trim() ? post.title : 'Untitled article',
        excerpt: sanitizeContent(post.excerpt || ''),
        displayDate: date.format('MMMM Do, YYYY')
    };
};

export const getPublishedArticles = async (
    cursor?: CursorInfo
): Promise<{ articles: PublishedArticle[]; pageInfo: PageInfo }> => {
    const { nodes, pageInfo } = await getArticleList(cursor);
    const available = nodes.filter(post => {
        if (post?.hasPassword === true) return false;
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
    if (!post || post.hasPassword === true) return null;
    validateArticle(post);
    if (!isPublishedArticle(post) || articleSlug(post.slug) !== slug) return null;
    if (typeof post.content !== 'string' || !post.content.trim()) throw new Error('Failed to fetch data');
    return prepareArticle(post);
};
