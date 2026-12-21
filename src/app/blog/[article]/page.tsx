import { ReactNode } from 'react';
import { notFound } from 'next/navigation';

import { getPublishedArticle, getPublishedArticles } from '@utils/api/published-articles';
import { articleSlug } from '@utils/published-articles';
import { logPublishedArticleFailure } from '@utils/published-article-failures';
import { Article } from '@components/post/article';
import { sanitizeContent } from '@utils/html-sanitizer';

export const generateStaticParams = async (): Promise<{ article: string }[]> => {
    try {
        const { articles } = await getPublishedArticles();
        return articles.flatMap(article => {
            const slug = articleSlug(article.slug);
            return slug ? [{ article: slug }] : [];
        });
    } catch (error) {
        logPublishedArticleFailure('static-params', error);
        return [];
    }
};

const BlogArticle = async ({ params }: { params: Promise<{ article: string }> }): Promise<ReactNode> => {
    const { article } = await params;
    const slug = articleSlug(article);
    if (!slug || (article !== slug && article !== encodeURIComponent(slug))) notFound();

    let post;
    try {
        post = await getPublishedArticle(slug);
    } catch (error) {
        logPublishedArticleFailure('detail', error);
        return <div role="alert">Article is temporarily unavailable. Please try again later.</div>;
    }
    if (!post || articleSlug(post.slug) !== slug) notFound();

    return (
        <Article title={post.title} date={post.date} featuredImage={post.featuredImage?.node?.sourceUrl}>
            <div dangerouslySetInnerHTML={{ __html: sanitizeContent(post.content || '') }} />
        </Article>
    );
};

export default BlogArticle;
