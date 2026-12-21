# Published articles restoration

Specification for [CLO-225](https://linear.app/cloud-city-fest/issue/CLO-225/web-restore-published-articles-on-the-cloud-city-website).

## Outcome

The public Articles page lists every published WordPress post with the `cloud-city` tag and `blog` category. Each card opens its own full article. The owner’s example is **After the Last Call—Post-Sober Parties and the Celebratory Lifestyle**, post ID 2179. Future eligible posts appear without a code change.

## Evidence and open questions

- The public Articles page returned HTTP 200 with “Soon...” and a stale cache header during the initial inspection.
- The previous blog query supplied the string `"null"` as absent cursors and the name `"Cloud City"` as a tag ID. It also treated missing GraphQL data as an empty result. These are local defects. Their contribution to the production symptom remains unverified.
- [WPGraphQL connection arguments](https://github.com/wp-graphql/wp-graphql/blob/main/plugins/wp-graphql/src/Type/Connection/PostObjects.php) support publication status, tag slugs, and category slugs. [Term connection arguments](https://github.com/wp-graphql/wp-graphql/blob/main/plugins/wp-graphql/src/Type/Connection/TermObjects.php) support slug filtering.
- The owner supplied the example ID and title. A scoped, read-only production CMS check confirmed that post 2179 is published, has the expected `cloud-city` tag and `blog` category, and returns the full article content. Deployed revision, cache behavior, and public smoke verification remain separate evidence.

## Design

1. Query published posts without a password by tag slug and category slug, newest first. Bind pagination cursors as GraphQL variables, with absent cursors passed as null. Render at most 100 cards per page and provide older and newer links when available.
2. Check publication status, password protection, taxonomy, identity, and slug on both list and detail responses. Give untitled posts a fallback title. Resolve each detail route by slug and sanitize its full content. Reject unrelated or unpublished posts and unsafe or double-encoded route parameters. Render the title returned by WPGraphQL as React text. Make the featured image, date, and title article links while keeping sanitized editorial excerpt links outside those links.
3. Show the existing empty state for an empty feed and a non-disclosing, accessible unavailable state for HTTP, GraphQL, or malformed-response failures. Log only the route scope and failure category; never log provider error details. Preserve the 60-second revalidation interval. Routes beyond the first prerendered page remain available on demand.
4. Leave event queries, CMS content, configuration, consent, and release settings unchanged.

## Verification

- Use focused tests for bound queries, multiple eligible posts, excluded posts, pagination, safe rendering, malformed responses, and direct-route rejection.
- Exercise desktop and mobile navigation from image, date, and title card surfaces, keyboard use, accessibility, and pagination with the synthetic loopback fixture. Run the repository lint, typecheck, unit, build, and browser gates on the candidate.
- [Next.js documents](https://nextjs.org/docs/app/api-reference/file-conventions/not-found#not-found) that streamed not-found responses can retain HTTP 200. Browser checks require the not-found UI and `noindex` metadata, allowing HTTP 404 or a streamed 200.
- Establish the production cause with separately approved, minimal read-only CMS evidence. After separately approved release, verify the public list and real article links without mutation.
- Earlier loopback comparisons used different workloads and did not establish a tenfold speedup. This change fetches article metadata for the list and full content only for the selected detail. Production latency remains unmeasured.

## Boundaries

The candidate makes no CMS changes and does not authorize a merge or deployment. Revisit caching only if evidence implicates it.
