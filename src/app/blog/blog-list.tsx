import Link from 'next/link';
import Image from 'next/image';

import type { getPublishedArticles } from '@utils/api/published-articles';
import { articleSlug } from '@utils/published-articles';
import styles from './blog.module.css';

const BlogList = ({ result }: { result?: Awaited<ReturnType<typeof getPublishedArticles>> }) => {
    const pageInfo = result?.pageInfo;

    return (
        <div className={styles.blogContainer}>
            <header className={styles.titleContainer}>
                <h1 className={styles.blogTitle}>Articles</h1>
            </header>
            <section className={styles.blogList}>
                {!result ? (
                    <div className={styles.errorState} role="alert">
                        <p className={styles.errorTitle}>Articles are temporarily unavailable.</p>
                        <p className={styles.errorCopy}>Please try again later.</p>
                    </div>
                ) : result.articles.length ? result.articles.map(article => {
                    const slug = articleSlug(article.slug);
                    if (!slug) return null;
                    const href = '/blog/' + encodeURIComponent(slug);
                    return (
                        <article className={styles.blogCardContainer} key={article.databaseId}>
                            {article.featuredImage?.node?.sourceUrl && (
                                <div className={styles.imageContainer}>
                                    <Link href={href} className={styles.imageLink}>
                                        <Image
                                            src={article.featuredImage.node.sourceUrl}
                                            alt={article.featuredImage.node.altText || 'Blog featured image'}
                                            className={styles.featuredImage}
                                            width={280}
                                            height={170}
                                            loading="lazy"
                                            quality={75}
                                        />
                                    </Link>
                                </div>
                            )}
                            <div className={styles.blogCardContent}>
                                <div className={styles.blogDate}>
                                    <Link href={href} className={styles.dateLink}>
                                        <p><span>&gt; </span>{article.displayDate}</p>
                                    </Link>
                                </div>
                                <h2 className={styles.h2}>
                                    <Link href={href}>{article.title}</Link>
                                </h2>
                                <div dangerouslySetInnerHTML={{ __html: article.excerpt || '' }} />
                            </div>
                        </article>
                    );
                }) : <div>Soon...</div>}
            </section>
            {(pageInfo?.hasPreviousPage || pageInfo?.hasNextPage) && (
                <nav aria-label="Article pages" className={styles.blogList}>
                    {pageInfo.hasPreviousPage && pageInfo.startCursor && (
                        <Link href={'/blog/page/previous?' + new URLSearchParams({ before: pageInfo.startCursor })}>
                            Newer articles
                        </Link>
                    )}
                    {pageInfo.hasNextPage && pageInfo.endCursor && (
                        <Link href={'/blog/page/next?' + new URLSearchParams({ after: pageInfo.endCursor })}>
                            Older articles
                        </Link>
                    )}
                </nav>
            )}
        </div>
    );
};

export default BlogList;
