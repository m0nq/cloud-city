import { notFound } from 'next/navigation';

import { getPublishedArticles } from '@utils/api/published-articles';
import { logPublishedArticleFailure } from '@utils/published-article-failures';
import BlogList from '../../blog-list';

const BlogPage = async ({
    params,
    searchParams
}: {
    params: Promise<{ direction: string }>;
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) => {
    const { direction } = await params;
    const search = await searchParams;
    const key = direction === 'next' ? 'after' : direction === 'previous' ? 'before' : null;
    const cursor = key && search[key];
    if (
        !key || typeof cursor !== 'string' || !cursor || cursor.length > 1024 ||
        /[\u0000-\u001f\u007f]/u.test(cursor) || Object.keys(search).length !== 1
    ) notFound();

    let result;
    try {
        result = await getPublishedArticles({ [key]: cursor });
    } catch (error) {
        logPublishedArticleFailure('pagination', error);
        result = undefined;
    }
    return <BlogList result={result} />;
};

export default BlogPage;
