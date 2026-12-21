import http from 'node:http';

const resolveAliasedEnv = (environment, descriptiveName, legacyName, defaultValue, equivalent = (left, right) => left === right) => {
    const descriptiveValue = environment[descriptiveName];
    const legacyValue = environment[legacyName];
    const hasDescriptiveValue = descriptiveValue !== undefined && descriptiveValue !== '';
    const hasLegacyValue = legacyValue !== undefined && legacyValue !== '';

    if (!hasDescriptiveValue && !hasLegacyValue) return defaultValue;
    if (!hasDescriptiveValue) return legacyValue;
    if (!hasLegacyValue) return descriptiveValue;
    if (!equivalent(descriptiveValue, legacyValue)) {
        throw new Error(`Conflicting environment variables: ${descriptiveName} and ${legacyName}`);
    }

    return descriptiveValue;
};

const numericValuesEquivalent = (descriptiveValue, legacyValue) =>
    descriptiveValue === legacyValue || Number(descriptiveValue) === Number(legacyValue);

const port = Number(
    resolveAliasedEnv(process.env, 'CC_FIXTURE_PORT', 'CLO140_FIXTURE_PORT', '4318', numericValuesEquivalent)
);
const allowedStates = new Set(['empty', 'populated', 'delayed', 'failed', 'graphql-error', 'partial-error', 'malformed', 'articles-paged']);
const allowedSignupStates = new Set(['success', 'failure', 'delayed-success']);
let state = 'populated';
let signupState = 'success';
const signupRequests = [];

// The slug and content are synthetic. The database ID matches the designated article.
const designatedArticle = {
    databaseId: 2179,
    slug: 'synthetic-after-the-last-call-🎉',
    status: 'publish',
    hasPassword: false,
    title: 'After the Last Call—Post-Sober Parties and the Celebratory Lifestyle',
    date: '2026-12-10T12:00:00Z',
    content: '<p>Synthetic designated article detail.</p>',
    excerpt: '<p>A synthetic article excerpt. <a href="https://example.invalid/source">Synthetic source</a></p>',
    featuredImage: null,
    categories: { nodes: [{ name: 'Blog', slug: 'blog' }] },
    tags: { nodes: [{ name: 'Cloud City', slug: 'cloud-city' }] }
};
const secondArticle = {
    ...designatedArticle,
    databaseId: 2180,
    slug: 'synthetic-other-article',
    title: 'Synthetic Other Article',
    content: '<p>Synthetic second article detail.</p>'
};

const unrelatedArticle = {
    ...secondArticle,
    databaseId: 2181,
    slug: 'synthetic-unrelated-article',
    title: 'Synthetic Unrelated Article',
    tags: { nodes: [{ name: 'Other', slug: 'other' }] }
};
const draftArticle = { ...secondArticle, databaseId: 2182, slug: 'synthetic-draft', status: 'draft' };
const untitledArticle = {
    ...secondArticle, databaseId: 2184, slug: 'synthetic-untitled', title: null,
    content: '<p>Synthetic untitled article detail.</p>'
};
const protectedArticle = {
    ...secondArticle, databaseId: 2185, slug: 'synthetic-protected', hasPassword: true,
    title: null, date: null, categories: null, tags: null, content: null
};
const eventArticle = {
    ...secondArticle,
    databaseId: 2183,
    slug: 'synthetic-event-article',
    categories: { nodes: [{ name: 'Events', slug: 'events' }] }
};
const articlePosts = currentState => {
    const extra = currentState === 'articles-paged'
        ? Array.from({ length: 99 }, (_, index) => ({
            ...secondArticle,
            databaseId: 3000 + index,
            slug: `synthetic-archive-${index}`,
            title: `Synthetic Archive ${index}`,
            content: `<p>Synthetic archive detail ${index}.</p>`
        }))
        : [];
    return [designatedArticle, secondArticle, ...extra, unrelatedArticle, draftArticle, eventArticle, untitledArticle, protectedArticle];
};

const articlePage = (currentState, variables) => {
    const eligible = (currentState === 'empty' ? [] : articlePosts(currentState)).filter(post =>
        post.status === 'publish' && !post.hasPassword &&
        post.categories.nodes.some(term => term.slug === 'blog') &&
        post.tags.nodes.some(term => term.slug === 'cloud-city')
    );
    const cursorIndex = cursor => {
        const match = /^article-(\d+)$/u.exec(cursor || '');
        return match ? Number(match[1]) : -1;
    };
    const after = cursorIndex(variables?.after);
    const before = cursorIndex(variables?.before);
    const start = variables?.before ? Math.max(0, before - (variables.last || 0)) : after + 1;
    const end = variables?.before ? Math.max(0, before) : Math.min(eligible.length, start + (variables?.first || 0));
    const nodes = eligible.slice(start, end).map(({ content: _content, ...post }) => post);
    return {
        data: {
            posts: {
                nodes,
                pageInfo: {
                    hasNextPage: end < eligible.length,
                    endCursor: nodes.length ? `article-${end - 1}` : null,
                    hasPreviousPage: start > 0,
                    startCursor: nodes.length ? `article-${start}` : null
                }
            }
        }
    };
};

const eventPosts = [
    {
        databaseId: 140171,
        date: '2099-01-03T12:00:00-08:00',
        content: '<p>Gathering-specific detail content.</p>',
        excerpt: '<p>A deterministic loopback gathering.</p>',
        featuredImage: null,
        title: 'Synthetic Cloud City Gathering',
        uri: 'synthetic-cloud-city-gathering',
        eventsFields: {
            address: 'Loopback Gathering Venue',
            eventDateTime: '2099-01-01T20:00:00-08:00',
            ticketLink: 'https://example.invalid/synthetic-gathering-ticket'
        },
        categories: { nodes: [{ name: 'Events' }] },
        tags: { nodes: [{ name: 'Cloud City' }] }
    },
    {
        databaseId: 140172,
        date: '2099-01-02T12:00:00-08:00',
        content: '<p>Earlier-specific detail content.</p>',
        excerpt: '<p>A deterministic earlier event.</p>',
        featuredImage: null,
        title: 'Synthetic Earlier Event',
        uri: '/events/synthetic-earlier-event/',
        eventsFields: {
            address: 'Loopback Earlier Venue',
            eventDateTime: '2099-01-01T18:00:00-08:00',
            ticketLink: 'https://example.invalid/synthetic-earlier-ticket'
        },
        categories: { nodes: [{ name: 'Events' }] },
        tags: { nodes: [{ name: 'Cloud City' }] }
    }
];

const eventSlug = post => post.uri.split('/').filter(Boolean).at(-1);

const json = (response, statusCode, body) => {
    const payload = JSON.stringify(body);
    response.writeHead(statusCode, {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Length': Buffer.byteLength(payload),
        'Cache-Control': 'no-store'
    });
    response.end(payload);
};

const responseForState = currentState => {
    if (currentState === 'populated' || currentState === 'delayed') {
        return {
            data: {
                posts: {
                    pageInfo: {
                        hasNextPage: false,
                        endCursor: null,
                        hasPreviousPage: false,
                        startCursor: null
                    },
                    edges: eventPosts.map(post => ({ post }))
                }
            }
        };
    }

    return {
        data: {
            posts: {
                pageInfo: {
                    hasNextPage: false,
                    endCursor: null,
                    hasPreviousPage: false,
                    startCursor: null
                },
                edges: []
            }
        }
    };
};

const readRequestBody = async request => {
    const chunks = [];
    for await (const chunk of request) {
        chunks.push(chunk);
    }
    return Buffer.concat(chunks).toString('utf8');
};

const parseRequestBody = async request => {
    if (request.method !== 'POST') {
        return {};
    }

    const body = await readRequestBody(request);
    try {
        return JSON.parse(body);
    } catch {
        return {};
    }
};

const server = http.createServer(async (request, response) => {
    const requestURL = new URL(request.url || '/', `http://127.0.0.1:${port}`);

    if (requestURL.pathname === '/health') {
        json(response, 200, { ok: true, state });
        return;
    }

    if (requestURL.pathname.startsWith('/__cc_fixture/state/')) {
        const nextState = requestURL.pathname.split('/').at(-1);
        if (!allowedStates.has(nextState)) {
            json(response, 400, { ok: false, error: 'Unknown fixture state' });
            return;
        }

        state = nextState;
        json(response, 200, { ok: true, state });
        return;
    }

    if (requestURL.pathname.startsWith('/__cc_fixture/signup-state/')) {
        const nextSignupState = requestURL.pathname.split('/').at(-1);
        if (!allowedSignupStates.has(nextSignupState)) {
            json(response, 400, { ok: false, error: 'Unknown signup fixture state' });
            return;
        }

        signupState = nextSignupState;
        signupRequests.length = 0;
        json(response, 200, { ok: true, signupState });
        return;
    }

    if (requestURL.pathname === '/__cc_fixture/signup-requests') {
        json(response, 200, { signupState, requests: signupRequests });
        return;
    }

    if (requestURL.pathname === '/api/subscribers') {
        const payload = await parseRequestBody(request);
        signupRequests.push(payload);
        if (signupState === 'delayed-success') {
            await new Promise(resolve => setTimeout(resolve, 900));
        }
        if (signupState === 'failure') {
            json(response, 400, { error: 'Synthetic MailerLite rejection' });
            return;
        }

        json(response, 201, { data: { id: 'synthetic-subscriber' } });
        return;
    }

    if (requestURL.pathname === '/graphql') {
        const payload = await parseRequestBody(request);
        const query = typeof payload.query === 'string' ? payload.query : '';
        const isDetailQuery = /\bpost\s*\(/u.test(query);
        const requestedState = requestURL.searchParams.get('state');
        const requestState = allowedStates.has(requestedState) ? requestedState : state;

        if (requestState === 'delayed') await new Promise(resolve => setTimeout(resolve, 1200));
        if (requestState === 'failed') {
            json(response, 503, { errors: [{ message: 'Synthetic WordPress failure' }] });
            return;
        }
        if (requestState === 'graphql-error' || requestState === 'partial-error') {
            json(response, 200, {
                ...(requestState === 'partial-error' ? { data: { post: designatedArticle } } : {}),
                errors: [{ message: 'Synthetic provider detail' }]
            });
            return;
        }
        if (requestState === 'malformed') {
            json(response, 200, { data: {} });
            return;
        }

        if (/query\s+WPArticleList\b/u.test(query)) {
            json(response, 200, requestState === 'empty'
                ? articlePage('empty', { first: 100 })
                : articlePage(requestState, payload.variables));
            return;
        }
        if (/query\s+WPArticle\b/u.test(query)) {
            const slug = typeof payload.variables?.slug === 'string' ? payload.variables.slug : null;
            const post = articlePosts(requestState).find(article => article.slug === slug);
            json(response, 200, { data: { post: requestState === 'empty' ? null : post ?? null } });
            return;
        }
        if (isDetailQuery) {
            const requestedSlug = typeof payload.variables?.uri === 'string' ? payload.variables.uri : null;
            const detailPost = eventPosts.find(post => eventSlug(post) === requestedSlug);
            json(response, 200, { data: { post: detailPost ?? null } });
            return;
        }

        json(response, 200, responseForState(requestState));
        return;
    }

    json(response, 404, { ok: false, error: 'Not found' });
});

server.listen(port, '127.0.0.1', () => {
    console.log(`Cloud City loopback fixture listening on http://127.0.0.1:${port}`);
});

const shutdown = () => server.close(() => process.exit(0));
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
