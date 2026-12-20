import moment from 'moment';

import type { Post } from '@data-types/types';
import { getPost } from '@utils/api/wp-actions';
import { sanitizeContent } from '@utils/html-sanitizer';
import { isPublishedArticle, publishedArticleId } from '@utils/published-articles';

export type PublishedArticle = Post & { displayDate: string };

export const getPublishedArticle = async (): Promise<PublishedArticle | null> => {
    const post = await getPost(String(publishedArticleId), 'DATABASE_ID');
    if (Object.keys(post).length === 0) return null;
    if (
        typeof post.databaseId !== 'number' || typeof post.status !== 'string' ||
        typeof post.slug !== 'string' || typeof post.title !== 'string' || typeof post.date !== 'string'
    ) {
        throw new Error('Failed to fetch data');
    }
    if (!isPublishedArticle(post)) return null;
    if (typeof post.content !== 'string' || !post.content.trim()) throw new Error('Failed to fetch data');
    return {
        ...post,
        excerpt: sanitizeContent(post.excerpt || ''),
        displayDate: moment.parseZone(post.date).format('MMMM Do, YYYY')
    };
};
