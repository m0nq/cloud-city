// __tests__/utils/api/wp-actions.test.ts
import { createJsonResponse } from '../../helpers/http-response';

const ORIGINAL_ENV = process.env;

describe('wp-actions', () => {
    beforeEach(() => {
        jest.resetModules();
        jest.clearAllMocks();
        process.env = {
            ...ORIGINAL_ENV,
            WORDPRESS_API_URL: 'https://example.test/graphql'
        };
        global.fetch = jest.fn() as unknown as typeof fetch;
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    afterAll(() => {
        process.env = ORIGINAL_ENV;
    });

    it('getPosts returns mapped posts/pageInfo and sends expected GraphQL payload', async () => {
        const edges = [
            {
                post: {
                    databaseId: 1,
                    uri: '/events/sunset/',
                    title: 'Sunset',
                    date: '2026-05-10T19:00:00'
                }
            }
        ];
        const pageInfo = {
            hasNextPage: true,
            endCursor: 'cursor-end',
            hasPreviousPage: false,
            startCursor: 'cursor-start'
        };

        (global.fetch as jest.Mock).mockResolvedValueOnce(
            createJsonResponse({
                data: {
                    posts: {
                        edges,
                        pageInfo
                    }
                }
            })
        );

        const { getPosts } = await import('@/utils/api/wp-actions');
        const result = await getPosts({ tag: 'Cloud City', category: 'Events' }, 5, { after: 'cursor-after' });

        expect(result).toEqual({ posts: edges, pageInfo });
        expect(global.fetch).toHaveBeenCalledTimes(1);

        const [url, init] = (global.fetch as jest.Mock).mock.calls[0] as [string, RequestInit];
        expect(url).toBe('https://example.test/graphql');
        expect(init).toMatchObject({
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            next: { revalidate: 60 }
        });

        const body = JSON.parse(String(init.body));
        expect(body.variables).toEqual({ uri: '' });
        expect(body.query).toContain('first: 5');
        expect(body.query).toContain('after: "cursor-after"');
        expect(body.query).toContain('tagId: "Cloud City"');
        expect(body.query).toContain('categoryName: "Events"');
    });

    it('getPosts falls back to empty data shape when response data is missing', async () => {
        (global.fetch as jest.Mock).mockResolvedValueOnce(createJsonResponse({ data: {} }));

        const { getPosts } = await import('@/utils/api/wp-actions');
        const result = await getPosts();

        expect(result).toEqual({
            posts: [],
            pageInfo: {
                hasNextPage: false,
                endCursor: null,
                hasPreviousPage: false,
                startCursor: null
            }
        });
    });

    it('getPosts throws when upstream response is not ok', async () => {
        (global.fetch as jest.Mock).mockResolvedValueOnce(createJsonResponse({}, false));

        const { getPosts } = await import('@/utils/api/wp-actions');

        await expect(getPosts()).rejects.toThrow('Failed to fetch data');
    });

    it('throws a clear configuration error when WORDPRESS_API_URL is missing', async () => {
        process.env = {
            ...ORIGINAL_ENV
        };

        const { getPosts } = await import('@/utils/api/wp-actions');

        await expect(getPosts()).rejects.toThrow(
            'WORDPRESS_API_URL is not configured. Add it to .env.local or the runtime environment.'
        );
        expect(global.fetch).not.toHaveBeenCalled();
    });

    it('getPost returns a single post and passes URI through GraphQL variables', async () => {
        const post = {
            databaseId: 8,
            uri: '/blog/unit-tests/',
            title: 'Unit Tests',
            date: '2026-02-25T10:00:00',
            content: '<p>hello</p>',
            eventsFields: {
                heroBackgroundTone: ['auto']
            }
        };

        (global.fetch as jest.Mock).mockResolvedValueOnce(
            createJsonResponse({
                data: {
                    post
                }
            })
        );

        const { getPost } = await import('@/utils/api/wp-actions');
        const result = await getPost('/unit-tests');

        expect(result).toEqual(post);

        const [, init] = (global.fetch as jest.Mock).mock.calls[0] as [string, RequestInit];
        const body = JSON.parse(String(init.body));
        expect(body.variables).toEqual({ uri: '/unit-tests' });
        expect(body.query).toContain('query WPPostQuery($uri: ID!)');
        expect(body.query).toContain('post(id: $uri, idType: SLUG)');
        expect(body.query).not.toContain('/unit-tests');
        expect(body.query).not.toContain('excerpt(format: RENDERED)');
        expect(body.query).toContain('heroBackgroundTone');
        expect(body.query).toContain('mediaDetails {');
        expect(body.query).toContain('width');
        expect(body.query).toContain('height');
    });

    it('getPost returns an empty object for a missing post', async () => {
        (global.fetch as jest.Mock).mockResolvedValueOnce(createJsonResponse({ data: { post: null } }));

        const { getPost } = await import('@/utils/api/wp-actions');

        await expect(getPost('/missing-post')).resolves.toEqual({});
    });

    it('preserves the existing slug lookup fallback', async () => {
        (global.fetch as jest.Mock).mockResolvedValueOnce(
            createJsonResponse({ data: {}, errors: [{ message: 'Synthetic provider error' }] })
        );
        const { getPost } = await import('@/utils/api/wp-actions');
        await expect(getPost('event-slug')).resolves.toEqual({});
    });

    it('requests a published, taxonomy-filtered article page with bound cursors', async () => {
        const pageInfo = { hasNextPage: true, endCursor: 'end', hasPreviousPage: false, startCursor: 'start' };
        (global.fetch as jest.Mock).mockResolvedValueOnce(
            createJsonResponse({ data: { posts: { nodes: [], pageInfo } } })
        );
        const { getArticleList } = await import('@/utils/api/wp-actions');
        await expect(getArticleList({ after: 'cursor"} injected' })).resolves.toEqual({ nodes: [], pageInfo });
        const [, init] = (global.fetch as jest.Mock).mock.calls[0] as [string, RequestInit];
        const body = JSON.parse(String(init.body));
        expect(body.variables).toEqual({ first: 100, last: null, after: 'cursor"} injected', before: null });
        expect(body.query).not.toContain('cursor"} injected');
        expect(body.query).toContain('status: PUBLISH');
        expect(body.query).toContain('hasPassword: false');
        expect(body.query).toContain('tagSlugIn: ["cloud-city"]');
        expect(body.query).toContain('categoryName: "blog"');
        expect(body.query).not.toContain('content(format: RENDERED)');
    });

    it('requests the full article and its eligibility metadata by bound slug', async () => {
        (global.fetch as jest.Mock).mockResolvedValueOnce(
            createJsonResponse({ data: { post: { databaseId: 2180, slug: 'another' } } })
        );
        const { getArticleBySlug } = await import('@/utils/api/wp-actions');
        await expect(getArticleBySlug('another')).resolves.toEqual({ databaseId: 2180, slug: 'another' });
        const [, init] = (global.fetch as jest.Mock).mock.calls[0] as [string, RequestInit];
        const body = JSON.parse(String(init.body));
        expect(body.variables).toEqual({ slug: 'another' });
        expect(body.query).toContain('post(id: $slug, idType: SLUG)');
        for (const field of ['status', 'hasPassword', 'slug', 'content(format: RENDERED)', 'categories', 'tags']) {
            expect(body.query).toContain(field);
        }
    });

    it.each([{ data: {} }, { data: { post: false } }, { data: { post: [] } }, { data: { post: {} } },
        { data: { post: null }, errors: [{ message: 'private provider detail' }] }])(
        'rejects malformed or GraphQL-error article responses', async response => {
            (global.fetch as jest.Mock).mockResolvedValueOnce(createJsonResponse(response));
            const { getArticleBySlug } = await import('@/utils/api/wp-actions');
            await expect(getArticleBySlug('another')).rejects.toThrow('Failed to fetch data');
        }
    );

    it('rejects malformed article connections', async () => {
        (global.fetch as jest.Mock).mockResolvedValueOnce(createJsonResponse({ data: { posts: { nodes: [] } } }));
        const { getArticleList } = await import('@/utils/api/wp-actions');
        await expect(getArticleList()).rejects.toThrow('Failed to fetch data');
    });

    it('paginates backwards with a last and before cursor', async () => {
        const pageInfo = { hasNextPage: true, endCursor: 'end', hasPreviousPage: false, startCursor: 'start' };
        (global.fetch as jest.Mock).mockResolvedValueOnce(createJsonResponse({ data: { posts: { nodes: [], pageInfo } } }));
        const { getArticleList } = await import('@/utils/api/wp-actions');
        await getArticleList({ before: 'cursor' });
        const [, init] = (global.fetch as jest.Mock).mock.calls[0] as [string, RequestInit];
        expect(JSON.parse(String(init.body)).variables).toEqual({ first: null, last: 100, after: null, before: 'cursor' });
    });

    it('keeps untrusted detail-route input out of the GraphQL document', async () => {
        const untrustedUri = 'unit-tests"} query Injected { secret } #';
        (global.fetch as jest.Mock).mockResolvedValueOnce(createJsonResponse({ data: { post: {} } }));

        const { getPost } = await import('@/utils/api/wp-actions');
        await getPost(untrustedUri);

        const [, init] = (global.fetch as jest.Mock).mock.calls[0] as [string, RequestInit];
        const body = JSON.parse(String(init.body));
        expect(body.variables).toEqual({ uri: untrustedUri });
        expect(body.query).not.toContain(untrustedUri);
    });

    // --- New Tests: Event Timezone Sanitization ---

    it("getPosts sanitizes eventDateTime by stripping the '+00:00' suffix to enforce local time", async () => {
        const rawEventDate = '2026-04-18T16:00:00+00:00';
        const expectedCleanDate = '2026-04-18T16:00:00';

        (global.fetch as jest.Mock).mockResolvedValueOnce(
            createJsonResponse({
                data: {
                    posts: {
                        edges: [
                            {
                                post: {
                                    databaseId: 1,
                                    title: 'Cloud City: Spring Session',
                                    eventsFields: {
                                        eventDateTime: rawEventDate
                                    }
                                }
                            }
                        ]
                    }
                }
            })
        );

        const { getPosts } = await import('@/utils/api/wp-actions');
        const result = await getPosts();
        const [firstPost] = result.posts;

        expect(result.posts).toHaveLength(1);
        expect(firstPost?.post.eventsFields?.eventDateTime).toBe(expectedCleanDate);
    });

    it('getPosts gracefully handles null eventDateTime values without crashing', async () => {
        (global.fetch as jest.Mock).mockResolvedValueOnce(
            createJsonResponse({
                data: {
                    posts: {
                        edges: [
                            {
                                post: {
                                    databaseId: 2,
                                    title: 'Past Event',
                                    eventsFields: {
                                        eventDateTime: null
                                    }
                                }
                            }
                        ]
                    }
                }
            })
        );

        const { getPosts } = await import('@/utils/api/wp-actions');
        const result = await getPosts();
        const [firstPost] = result.posts;

        expect(result.posts).toHaveLength(1);
        expect(firstPost?.post.eventsFields?.eventDateTime).toBeNull();
    });

    it("getPost sanitizes eventDateTime by stripping the '+00:00' suffix to enforce local time", async () => {
        const rawEventDate = '2026-04-18T16:00:00+00:00';
        const expectedCleanDate = '2026-04-18T16:00:00';

        (global.fetch as jest.Mock).mockResolvedValueOnce(
            createJsonResponse({
                data: {
                    post: {
                        databaseId: 1,
                        title: 'Cloud City: Spring Session',
                        eventsFields: {
                            eventDateTime: rawEventDate
                        }
                    }
                }
            })
        );

        const { getPost } = await import('@/utils/api/wp-actions');
        const result = await getPost('/cloud-city');

        expect(result.eventsFields?.eventDateTime).toBe(expectedCleanDate);
    });
});
