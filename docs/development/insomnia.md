# Insomnia development workflow

Insomnia is the interactive API client for Cloud City read-only API debugging.
The shared `Cloud City API` collection lives in the Cirquitree Workspace.

## Local debugging

Use the local fixture first. From the Cloud City worktree, start it with:

```sh
CLO140_FIXTURE_PORT=4318 corepack pnpm exec node scripts/clo-140-wordpress-fixture.mjs
```

In Insomnia, select the `Local Fixture` collection environment before sending
requests. It is the intended default.

Insomnia applies the active collection environment to every request. A request
named `GraphQL - Read - Production` still resolves to the local fixture while
`Local Fixture` is active; the request name is not a host or safety boundary.

- `Fixture - Health - Local` checks `GET {{ _.wordpress_fixture_origin }}/health`.
- `GraphQL - Read - Local Fixture` sends the repository's read-only event query
  to `POST {{ _.wordpress_graphql_url }}`.

Use this sequence for local debugging: start the fixture, select `Local Fixture`,
run the health request, run the local GraphQL request, and stop the fixture when
verification is complete.

The fixture is loopback-only and synthetic. Stop the process after local
verification. Do not use local fixture data as evidence of production health.

## Production read-only verification

Use production only for an explicitly needed read-only comparison. Select the
`Production Read-only` collection environment before sending
`GraphQL - Read - Production`.

Confirm both the environment selector and the resolved request URL before every
production request. With `Production Read-only` active, the request resolves to
`https://cirquitree.com/graphql`. The production environment contains no
credentials.

The request must remain a GraphQL query. Do not add mutation operations, write
requests, or production credentials to the shared collection.

## Secrets and collaboration

Keep credentials out of the shared Cloud Sync collection and repository files.
If a future authenticated workflow is approved, use Insomnia's private secret
environment or vault workflow; confidential variables are masked in the UI but
are not encrypted secret storage. See the [Insomnia environments
documentation](https://developer.konghq.com/insomnia/environments/).

The collection currently uses Cloud Sync for team access. If it becomes a
versioned development contract, evaluate a separate Git Sync or redacted
export change rather than copying secrets or relying on undocumented local
state.

## Troubleshooting

- A local request that cannot connect usually means the fixture is not running
  on port `4318`.
- A request resolving to the wrong host usually means the active collection
  environment is wrong; inspect the environment selector before sending.
- A production failure is not evidence that the local fixture is broken. Keep
  the local and production checks separate when diagnosing a failure boundary.
