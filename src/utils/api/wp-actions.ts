// src/utils/api/wp-actions.ts
'use server';

import { WhereClause } from '@data-types/types';
import { CursorInfo } from '@data-types/types';
import { PostEdges } from '@data-types/types';
import { PageInfo } from '@data-types/types';
import { QueryString } from '@data-types/types';
import { DataResponse } from '@data-types/types';
import { Post } from '@data-types/types';
import type { ArticlePost } from '@data-types/types';

const getWordPressApiUrl = (): string => {
    const wordpressApiUrl = process.env.WORDPRESS_API_URL?.trim();

    if (!wordpressApiUrl) {
        throw new Error('WORDPRESS_API_URL is not configured. Add it to .env.local or the runtime environment.');
    }

    return wordpressApiUrl;
};

const getQuery = async (
    postQuery: string,
    uri: string = '',
    variables: Record<string, unknown> = { uri }
): Promise<Response> => {

    const res = await fetch(getWordPressApiUrl(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        next: {
            revalidate: 60
        },
        body: JSON.stringify({ query: postQuery, variables })
    });

    if (!res.ok) {
        // This will activate the closest `error.js` Error Boundary
        throw new Error('Failed to fetch data');
    }

    return res;
};

// Take a filter param to filter projects?
export const getPosts = async (
    filter: WhereClause = {},
    first: number = 10,
    cursorInfo?: CursorInfo
): Promise<{ posts: PostEdges[]; pageInfo: PageInfo }> => {
    // Filter the list by projects
    const postsQuery: QueryString = `query WPAllPostQuery {
      posts(
        first: ${first},
        before: "${cursorInfo?.before || null}",
        after: "${cursorInfo?.after || null}",
        where: {
          orderby: {field: DATE, order: DESC},
          tagId: "${filter.tag || ''}",
          categoryName: "${filter.category || ''}"
        }
      ) {
        pageInfo {
          hasNextPage
          endCursor
          hasPreviousPage
          startCursor
        }
        edges {
          post: node {
            categories {
              nodes {
                name
              }
            }
            featuredImage {
              node {
                altText
                sourceUrl
                sizes
              }
            }
            databaseId
            date
            excerpt(format: RENDERED)
            eventsFields {
              address
              eventDateTime
              ticketLink
            }
            tags {
              nodes {
                name
              }
            }
            title(format: RENDERED)
            uri
          }
        }
      }
    }`;

    const res = await getQuery(postsQuery);

    const { data }: DataResponse = await res.json();

    // There's a bug in WPGraphQL where it sometimes returns null values for both cursors
    // if (!data?.posts?.pageInfo?.hasNextPage && !data?.posts?.pageInfo?.hasPreviousPage) {
    //     return await getPosts();
    // }

    // INTERCEPT AND SANITIZE: Strip the forced UTC timezone from WPGraphQL
    const cleanEdges = (data?.posts?.edges || []).map((edge: PostEdges) => {
        if (edge.post?.eventsFields?.eventDateTime) {
            edge.post.eventsFields.eventDateTime = edge.post.eventsFields.eventDateTime.replace('+00:00', '');
        }
        return edge;
    });

    return {
        posts: cleanEdges,
        pageInfo: data?.posts?.pageInfo || {
            hasNextPage: false,
            endCursor: null,
            hasPreviousPage: false,
            startCursor: null
        }
    };
};

export const getPost = async (uri: string): Promise<Post> => {
    const postQuery: QueryString = `query WPPostQuery($uri: ID!) {
            post(id: $uri, idType: SLUG) {
                content(format: RENDERED)
                date
                featuredImage {
                  node {
                    altText
                    sourceUrl
                    mediaDetails {
                      width
                      height
                    }
                  }
                }
                title
                eventsFields {
                  address
                  eventDateTime
                  ticketLink
                  heroBackgroundTone
                }
              }
            }`;

    const res = await getQuery(postQuery, uri);
    const payload = await res.json();
    const post: Post = payload?.data?.post || {};

    // INTERCEPT AND SANITIZE: Strip the forced UTC timezone from WPGraphQL
    if (post?.eventsFields?.eventDateTime) {
        post.eventsFields.eventDateTime = post.eventsFields.eventDateTime.replace('+00:00', '');
    }

    return post;
};

const articleFields = `
    databaseId
    slug
    status
    hasPassword
    title(format: RENDERED)
    date
    uri
    excerpt(format: RENDERED)
    featuredImage {
      node {
        altText
        sourceUrl
        mediaDetails { width height }
      }
    }
    categories(where: { slug: ["blog"] }) { nodes { name slug } }
    tags(where: { slug: ["cloud-city"] }) { nodes { name slug } }
`;

const getArticleData = async (query: string, variables: Record<string, unknown>) => {
    const res = await getQuery(query, '', variables);
    let payload;
    try {
        payload = await res.json();
    } catch {
        throw new Error('Failed to fetch data');
    }
    if (!payload?.data || (payload.errors !== undefined && (!Array.isArray(payload.errors) || payload.errors.length))) {
        throw new Error('Failed to fetch data');
    }
    return payload.data;
};

export const getArticleList = async (
    cursor: CursorInfo = {}
): Promise<{ nodes: ArticlePost[]; pageInfo: PageInfo }> => {
    if (cursor.after && cursor.before) throw new Error('Invalid article cursor');
    const query = `query WPArticleList($first: Int, $last: Int, $after: String, $before: String) {
      posts(
        first: $first, last: $last, after: $after, before: $before
        where: {
          status: PUBLISH
          hasPassword: false
          tagSlugIn: ["cloud-city"]
          categoryName: "blog"
          orderby: { field: DATE, order: DESC }
        }
      ) {
        nodes { ${articleFields} }
        pageInfo { hasNextPage endCursor hasPreviousPage startCursor }
      }
    }`;
    const data = await getArticleData(query, {
        first: cursor.before ? null : 100,
        last: cursor.before ? 100 : null,
        after: cursor.after || null,
        before: cursor.before || null
    });
    const posts = data.posts;
    const info = posts?.pageInfo;
    if (
        !Array.isArray(posts?.nodes) || !info ||
        typeof info.hasNextPage !== 'boolean' || typeof info.hasPreviousPage !== 'boolean' ||
        !(info.endCursor === null || typeof info.endCursor === 'string') ||
        !(info.startCursor === null || typeof info.startCursor === 'string') ||
        (info.hasNextPage && !info.endCursor) || (info.hasPreviousPage && !info.startCursor)
    ) {
        throw new Error('Failed to fetch data');
    }
    return posts;
};

export const getArticleBySlug = async (slug: string): Promise<ArticlePost | null> => {
    const query = `query WPArticle($slug: ID!) {
      post(id: $slug, idType: SLUG) {
        ${articleFields}
        content(format: RENDERED)
      }
    }`;
    const data = await getArticleData(query, { slug });
    const post = data.post;
    if (
        !Object.prototype.hasOwnProperty.call(data, 'post') ||
        (post !== null && (typeof post !== 'object' || Array.isArray(post) || !Object.keys(post).length))
    ) {
        throw new Error('Failed to fetch data');
    }
    return post;
};
