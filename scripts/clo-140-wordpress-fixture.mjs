import http from 'node:http';

const port = Number(process.env.CLO140_FIXTURE_PORT || 4318);
const allowedStates = new Set(['empty', 'populated', 'delayed', 'failed']);
let state = 'empty';

const eventPost = {
    databaseId: 140171,
    date: '2099-01-01T12:00:00-08:00',
    excerpt: '<p>A deterministic loopback event.</p>',
    featuredImage: null,
    title: 'Synthetic Cloud City Gathering',
    uri: 'synthetic-cloud-city-gathering',
    eventsFields: {
        address: 'Loopback Venue',
        eventDateTime: '2099-01-01T20:00:00-08:00',
        ticketLink: 'https://example.invalid/synthetic-ticket'
    },
    categories: { nodes: [{ name: 'Events' }] },
    tags: { nodes: [{ name: 'Cloud City' }] }
};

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
                    edges: [{ post: eventPost }]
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
        const requestedState = requestURL.searchParams.get('state');
        const requestState = allowedStates.has(requestedState) ? requestedState : state;

        if (requestState === 'delayed') {
            await new Promise(resolve => setTimeout(resolve, 1200));
        }

        if (requestState === 'failed') {
            json(response, 503, { errors: [{ message: 'Synthetic WordPress failure' }] });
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
