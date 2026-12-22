# Relationship experience Loop 2 SDD v0.6 — Functional closeout and local development reliability

Status: Founder-authorized closeout amendment; contextual acceptance and release approval remain pending.

This amendment preserves SDD v0.5, the accepted A2 / Original 01 direction, the current localized foreground halo, accepted copy, Partiful-first hierarchy, email disclosure, signup behavior, event states, and signup-footer-accessibility-remediation ownership.

## Final supporting copy

Founder-approved Marketing copy is `Discover what's next.`. No other audience-facing copy or relationship hierarchy changes are included in this closeout.

## Scope decision

The animated-background contrast concern is explicitly deferred to the future website redesign. This is a scope deferral, not an accessibility-conformance claim. Do not tune the halo, change the cloud system, run further contrast experiments, or reopen creative exploration under relationship-experience.

## Local development diagnosis

The current worktree was clean at `6ef10e617006e8618e130ff84488a899c0501e86` but contained only `.env.example`; the bare admin root had no `.worktree-local` bootstrap source. The existing `worktreeinit` implementation correctly supports `.env.local` and `.env.*.local` propagation, preserves existing assignments, adds missing assignments only, protects local files with Git excludes, and skips dependency installation when `node_modules` already exists. A bounded invocation with a synthetic token sentinel confirmed it had no source files to copy and made no shell or application change. No credentials were read.

The reported development failures separated as follows:

- Turbopack mode deterministically emitted a `react-loadable-manifest.json` entry for `src_components_signup_call-to-action-form_tsx_0edti33._.js` while emitting `src_components_signup_call-to-action-form_tsx_0f_z0lk._.js`; the requested module returned 404. Clearing `.next` did not change the mismatch.
- Webpack mode produced no signup chunk 404, failed request, page error, or unexpected browser diagnostic when opened at the stable `http://localhost:3000` origin. Opening the same dev server at `http://127.0.0.1:3000` triggered Next's cross-origin HMR protection and could prevent the lazily loaded Events section from appearing; this is a host-origin preview constraint, not evidence of a production application defect.
- Missing `WORDPRESS_API_URL` was a real local environment prerequisite failure, not a source defect.
- Two HTTP 500 responses were reproduced only with the synthetic failed WordPress fixture; the visitor-facing recovery state rendered and the diagnostics were expected.
- React DevTools/HMR messages are development diagnostics, not product failures. Unused preload warnings remain owned by preload-warning-follow-up.

## Scoped correction

The existing `pnpm dev` script now invokes `next dev --webpack`, the smallest repository-local correction that makes ordinary development deterministic under the pinned Next.js runtime without adding dependencies or changing production build behavior.

Use the existing browser-testing-foundation loopback fixture for synthetic event states. Real local WordPress retrieval still requires an approved `.env.local` or runtime `WORDPRESS_API_URL`; do not copy the unrelated local environment or production credentials.

## Acceptance and gates

- Homepage and signup dynamic JavaScript load without the Turbopack chunk 404.
- Empty, populated, delayed, and failed event states remain distinct; synthetic failed-state 500s are expected and must render recovery messaging.
- Email disclosure, synthetic invalid validation, Partiful destination, and existing provider boundaries remain unchanged.
- The stable local preview origin is `http://localhost:3000`; use it for browser QA so the development HMR origin matches the page origin.
- Lint, typecheck, Jest, exact production build, and the existing production-mode Playwright foundation remain required.
- Native zoom, VoiceOver, physical devices, exhaustive animated-background contrast, real provider delivery, and production smoke remain separate acceptance or release checks.

## Stop conditions

Stop on missing approved local WordPress configuration, unexpected external requests, source or worktree drift, new dependency or lockfile requirements, any cloud/Original 01 change, or a need to modify user-level shell helpers. User-level helper changes require a separate maintenance envelope and approval.
