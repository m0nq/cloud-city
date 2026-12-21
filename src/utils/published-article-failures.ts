export type PublishedArticleFailureScope = 'list' | 'pagination' | 'static-params' | 'detail';

export const logPublishedArticleFailure = (
    scope: PublishedArticleFailureScope,
    error: unknown
): void => {
    const category = error instanceof Error && error.name ? error.name : 'unknown';
    console.error(`[blog/${scope}] Article load failed (${category})`);
};
