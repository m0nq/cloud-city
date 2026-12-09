# CLO-215 — Simplify CI/CD v0.1

Status: implementation candidate; production activation and final acceptance remain human decisions.

The compact [CC / Web project-instructions replacement](./clo-215-project-instructions-replacement.v0.1.md)
is prepared at 4,676 UTF-8 bytes and is a reviewable consolidation proposal,
not an authority expansion.

## Decision

Use one GitHub Actions workflow, triggered by pushes, with the native dependency
chain `verify` → `deploy` → `public_smoke`.

- `verify` checks out the exact pushed SHA, has read-only contents permission,
  and retains the existing pinned runtime, dependency, lint, type, Jest,
  synthetic build, Playwright, and axe gates.
- `deploy` can run only for `refs/heads/main`, requires `verify`, checks the
  checkout and current remote `main` SHA before provider work and again before
  deployment, then builds and deploys the exact prebuilt Vercel artifact.
- `public_smoke` requires `deploy` and runs the existing credential-free
  Cloud City positive and CirquiTree negative browser smoke. Its job is not
  conditionally skipped after a successful deployment. Normal dependency
  semantics still skip it when deployment fails or is cancelled, which leaves
  the workflow non-green; a skipped required smoke cannot make a successful
  deployment look fully verified.
- Feature verification may cancel older same-branch work. Main releases share a
  non-cancelling concurrency group; a stale pending run fails its exact-SHA
  guard rather than overwriting newer `main`.

## Alternatives considered

Vercel-managed remote build/Git promotion was rejected. The 2026-12-09
read-only provider context identifies the linked project on the team's Hobby
plan, with SSO protection for production and preview deployment URLs; the
project metadata does not establish an equivalent required-check-aware,
test-before-provider-build guarantee. No provider experiment or setting
mutation was authorized. Vercel's external-pipeline contract explicitly supports the current
`vercel pull` → local `vercel build --prod` → `vercel deploy --prebuilt --prod`
shape. Keeping it preserves source/build isolation, exact artifact identity,
the token-free build assertion, and qualified Node 26 Function evidence without
adding a provider setting or paid-service dependency.

Retaining the two-workflow `workflow_run` design was rejected because its
indirect skipped manual-recovery dependency already caused a false-green
release: run `48335327573` succeeded while `public_smoke` was skipped. Native
`needs` makes the causal gate visible and removes the cross-workflow identity
relay, dual checkout, manual SHA dispatch, completion-marker lookup, and their
fixture-only tests.

## Complexity reduction and boundaries

Removed: one workflow, six authorization/checkout/marker scripts, two
cross-workflow checkout roots, manual exact-SHA dispatch, and completion-marker
machinery. Retained: pinned tooling, release-age policy, exact revision/current
main checks, main-only environment credentials, prebuilt runtime assertion,
deployment HTTP smoke, public browser smoke, Vercel Git deployment disabled,
and synthetic-only City Center boundaries.

The active GitHub ruleset remains the required-check contract: strict `verify`
(Actions integration 15368), PR-only integration with zero required approvals,
deletion and non-fast-forward protections, and no bypass actors. The current
Production reviewer remains a separately governed transition safeguard; this
candidate does not remove or approve it.

Failure recovery is explicit: verification failure prevents deployment; a
provider operation with uncertain outcome requires provider-state reconciliation
before retry; after a successful deploy, rerun only failed production
verification where possible. No automatic rollback, provider mutation, reviewer
removal, or production activation is included.

This record supersedes the steady-state implementation guidance in the
CLO-214 record while retaining that record as historical provenance.
