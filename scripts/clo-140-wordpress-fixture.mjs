import http from 'node:http';

const port = Number(process.env.CLO140_FIXTURE_PORT || 4318);
const allowedStates = new Set(['empty', 'populated', 'delayed', 'failed', 'graphql-error', 'partial-error', 'malformed']);
let state = 'populated';

// The slug and content are synthetic. The database ID matches the designated article.
const designatedArticle = {
    databaseId: 2179,
    slug: 'synthetic-after-the-last-call-🎉',
    status: 'publish',
    title: 'After the Last Call—Post-Sober Parties and the Celebratory Lifestyle',
    date: '2026-12-10T12:00:00Z',
    content: '<p>Synthetic designated article detail.</p>',
    excerpt: '<p>A synthetic article excerpt. <a href="https://example.invalid/source">Synthetic source</a></p>',
    featuredImage: null
};
const unrelatedArticle = {
    ...designatedArticle,
    databaseId: 2180,
    slug: 'synthetic-other-article',
    title: 'Synthetic Other Article'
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

    if (requestURL.pathname.startsWith('/__clo140/state/')) {
        const nextState = requestURL.pathname.split('/').at(-1);
        if (!allowedStates.has(nextState)) {
            json(response, 400, { ok: false, error: 'Unknown fixture state' });
            return;
        }

        state = nextState;
        json(response, 200, { ok: true, state });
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

        if (isDetailQuery) {
            const requestedSlug = typeof payload.variables?.uri === 'string' ? payload.variables.uri : null;
            if (/idType:\s*DATABASE_ID/u.test(query)) {
                const article = [designatedArticle, unrelatedArticle].find(post => String(post.databaseId) === requestedSlug);
                json(response, 200, { data: { post: requestState === 'empty' ? null : article ?? null } });
                return;
            }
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
    console.log(`CLO-140 loopback WordPress fixture listening on http://127.0.0.1:${port}`);
});

const shutdown = () => server.close(() => process.exit(0));
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
