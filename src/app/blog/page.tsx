import Link from 'next/link';
import Image from 'next/image';

import styles from './blog.module.css';
import { getPublishedArticle } from '@utils/api/published-articles';
import { articleSlug } from '@utils/published-articles';

const Blog = async () => {
    const article = await getPublishedArticle().catch(() => undefined);
    const slug = article && articleSlug(article.slug);

    return (
        <div className={styles.blogContainer}>
            <header className={styles.titleContainer}>
                <h1 className={styles.blogTitle}>Articles</h1>
            </header>
            <section className={styles.blogList}>
                {article === undefined ? (
                    <div className={styles.errorState} role="alert">
                        <p className={styles.errorTitle}>Articles are temporarily unavailable.</p>
                        <p className={styles.errorCopy}>Please try again later.</p>
                    </div>
                ) : article && slug ? (
                    <Link href={'/blog/' + encodeURIComponent(slug)}>
                        <div className={styles.blogCardContainer}>
                            {article.featuredImage?.node?.sourceUrl && (
                                <div className={styles.imageContainer}>
                                    <Image
                                        src={article.featuredImage.node.sourceUrl}
                                        alt={article.featuredImage.node.altText || 'Blog featured image'}
                                        className={styles.featuredImage}
                                        width={280}
                                        height={170}
                                        loading="lazy"
                                        quality={75}
                                    />
                                </div>
                            )}
                            <div className={styles.blogCardContent}>
                                <div className={styles.blogDate}>
                                    <p><span>&gt; </span>{article.displayDate}</p>
                                </div>
                                <h2 className={styles.h2}>{article.title}</h2>
                                <div dangerouslySetInnerHTML={{ __html: article.excerpt || '' }} />
                            </div>
                        </div>
                    </Link>
                ) : (
                    <div>Soon...</div>
                )}
            </section>
        </div>
    );
};

export default Blog;
