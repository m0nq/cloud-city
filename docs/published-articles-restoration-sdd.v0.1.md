# Published articles restoration

Specification for [CLO-225](https://linear.app/cloud-city-fest/issue/CLO-225/web-restore-published-articles-on-the-cloud-city-website).

## Outcome

The public Articles page lists the published WordPress post **After the Last Call—Post-Sober Parties and the Celebratory Lifestyle**, identified by the owner as post ID 2179. Its card opens the matching article. No other post is eligible.

## Evidence and open questions

- The public Articles page returned HTTP 200 with “Soon...” and a stale cache header during the initial inspection.
- The previous blog query supplied the string `"null"` as absent cursors and the name `"Cloud City"` as a tag ID. It also treated missing GraphQL data as an empty result. These are local defects. Their contribution to the production symptom remains unverified.
- [WPGraphQL documents database-ID lookups](https://github.com/wp-graphql/wp-graphql/blob/main/plugins/wp-graphql/docs/posts-and-pages.md#single-post-by-database-id). The [content schema](https://github.com/wp-graphql/wp-graphql/blob/main/plugins/wp-graphql/src/Type/InterfaceType/ContentNode.php) exposes the post slug and status.
- The owner supplied the post ID and title. The live post status, slug, taxonomy, provider response, deployed revision, and cache behavior remain unverified. Direct production CMS reads require scoped approval.

## Design

1. Look up post 2179 by database ID. Accept only the matching ID with published status and a valid slug and title. The owner’s designation determines eligibility, so a missing tag or category cannot hide this article. Adding another article requires an explicit eligibility change.
2. Render the card and its sanitized excerpt using the returned slug. Keep editorial links outside the article link. Resolve detail routes against that same approved post, sanitize the content, and return not found for other slugs or unpublished posts. Reject malformed content and double-encoded route parameters while accepting canonical Unicode slugs.
3. Show the existing empty state for a missing or ineligible post. Show an accessible, non-disclosing unavailable state for HTTP, GraphQL, or malformed-response failures. Preserve the existing revalidation interval.
4. Leave event queries, CMS content, configuration, consent, and release settings unchanged.

## Verification

- Use focused tests for the ID lookup, publication and identity checks, safe rendering, malformed responses, and direct-route rejection.
- Exercise the populated loopback fixture in desktop and mobile browser tests, including keyboard navigation and accessibility checks. Run the repository lint, typecheck, unit, build, and browser gates on the candidate.
- A production-mode loopback check observed the unavailable state after a synthetic HTTP-200 GraphQL error and recovery after revalidation. The existing 60-second interval remains unchanged.
- [Next.js documents](https://nextjs.org/docs/app/api-reference/file-conventions/not-found#not-found) that streamed not-found responses can retain HTTP 200. Browser checks require the not-found UI and `noindex` metadata, allowing HTTP 404 or a streamed 200.
- Establish the production cause with separately approved, minimal read-only CMS evidence. After separately approved release, verify the public list and real article link without mutation.
- Two controlled loopback comparisons used 10 warm-up and 100 alternating measured requests per implementation. The baseline returned zero articles with a simulated invalid-cursor response, at 0.20–0.26 ms median and 0.32–0.50 ms p95. The candidate returned one article at 0.24–0.32 ms median and 0.37–0.58 ms p95. These paths perform different work, so the numbers do not establish a speedup or predict production latency.
- The single-ID lookup avoids fetching and filtering a feed for this requirement. No tenfold runtime improvement has been established.

## Boundaries

The candidate makes no CMS changes and does not authorize a merge or deployment. Revisit caching only if evidence implicates it.
