import { getPublishedArticles } from '@utils/api/published-articles';
import BlogList from './blog-list';

const Blog = async () => (
    <BlogList result={await getPublishedArticles().catch(() => undefined)} />
);

export default Blog;
