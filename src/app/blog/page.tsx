import { getPublishedArticles } from '@utils/api/published-articles';
import { logPublishedArticleFailure } from '@utils/published-article-failures';
import BlogList from './blog-list';

const Blog = async () => {
    let result;
    try {
        result = await getPublishedArticles();
    } catch (error) {
        logPublishedArticleFailure('list', error);
        result = undefined;
    }
    return <BlogList result={result} />;
};

export default Blog;
