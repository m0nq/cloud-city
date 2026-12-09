# CLO-214 — Continuous deployment SDD v0.2

Status: historical provenance; its two-workflow implementation path is
superseded by [CLO-215 — Simplify CI/CD](./clo-215-simplify-ci.v0.2.md).
The former production-activation hold is closed by the accepted automatic
release evidence in run [#263](https://github.com/m0nq/cloud-city/actions/runs/48403901360).
This record is not an active release gate.

Issue: [CLO-214](https://linear.app/cloud-city-fest/issue/CLO-214/web-restore-verified-continuous-deployment-to-vercel)

Related authority: [CLO-140](https://linear.app/cloud-city-fest/issue/CLO-140/cicd-add-playwright-e2e-gates-around-vercel-deployment), [CLO-206](https://linear.app/cloud-city-fest/issue/CLO-206/engineering-evaluate-aix-through-practical-cloud-city-delivery), [CLO-207](https://linear.app/cloud-city-fest/issue/CLO-207/web-qualify-and-release-the-modernized-production-baseline), and the [CLO-214 refinement comment](https://linear.app/cloud-city-fest/issue/CLO-214#comment-5abf60f4-7972-4057-ba8b-137318e62fdd).

> **Historical provenance only:** The decision and activation details below
> preserve the superseded implementation path. The accepted current contract
> is protected human merge → automatic exact-revision verification → automatic
> deployment → mandatory production verification. Exceptional recovery and
> provider or operational changes remain separately human-governed.

This record preserves the Founder-approved release intent and the December 8,
2026 merge-gate refinement: a human-approved PR merge to `main` must
automatically qualify and release the exact integrated revision without a
routine manual dispatch or second human deployment approval.

## Decision

Use GitHub Actions as the single deployment authority. The existing candidate
workflow remains the required, credential-free verification path. A single
deploy-capable workflow receives only a trusted successful `workflow_run` from
that candidate workflow on `main`. Manual dispatch remains a narrowly guarded
recovery path in the same workflow.

Privileged release jobs first check out the workflow's own trusted source at
`github.workflow_sha` under `trusted-workflow-source`. Only after trusted
authorization succeeds do they check out and re-verify the exact candidate
under the non-overlapping `release-candidate-source` directory. Deployment
commands run from the candidate directory; provider identifiers are scoped to
the individual Vercel steps that need them. This is required because the pinned
checkout action may remove a destination's contents when it is not already a
valid Git repository, independent of the `clean` input.

The Vercel Git link remains present for repository association, but native Git
deployment remains disabled by `vercel.json`. This prevents a duplicate provider
deployment path.

## Verification contract

The candidate workflow checks out the exact pushed SHA and runs the existing
Node, pinned Corepack/pnpm, dependency, peer, lint, type, Jest, synthetic build,
production-mode Playwright, and axe accessibility gates. The Playwright run
reuses the build already produced in that verification run; its test command
must execute the eight named CLO-140 tests and fail on skipped, unexecuted, or
failed tests. Synthetic browser reports, traces, and test results are retained
as actionable evidence even when the gate fails.

The release workflow accepts only:

- repository `m0nq/cloud-city`;
- the trusted Candidate verification workflow ID `439181197` and name;
- upstream event `push`, head branch `main`, conclusion `success`, and attempt 1;
- upstream head SHA equal to the release SHA;
- current remote `main` equal to the release SHA;
- checked-out HEAD equal to the release SHA;
- downstream attempt 1.

The release concurrency group is non-cancelling with `queue: max`, so a later
stale or ineligible event cannot replace a pending eligible event. Authorization
runs before provider operations and fails stale or out-of-order candidates
closed. A completion marker uploaded only after public browser smoke prevents a
duplicate eligible trigger or guarded recovery dispatch from repeating a
qualified release. The marker check validates the artifact's trusted release
workflow ID, completed-success status/conclusion, accepted release event,
`main` head branch, exact release SHA, originating run, and marker contents.
The marker is subject to GitHub artifact retention; after expiry a
guarded exact-SHA recovery may repeat provider work, but never releases a
different or unqualified revision. No candidate build artifact is consumed by
the privileged workflow; the exact SHA is checked out again.

## Post-deployment evidence

The deploy job retains exact-deployment HTTP checks for `/`, `/blog`, and
`/privacy-policy`. A separate credential-free Playwright job then verifies:

- Cloud City starts at `cloudcityfestival.com`, reaches the canonical `www`
  host, renders the `Cloud City` heading and `Articles` navigation, and loads
  representative routes;
- ordinary `cirquitree.com` does not present a normal WordPress/theme frontend;
  intentional admin, login, REST, GraphQL, and media reachability are not
  treated as presentation success or failure by themselves;
- browser console/page errors fail the smoke;
- no form submission or state-changing request is performed.

The Production job uses the scoped Vercel management token only for the
provider operations that require it: `vercel pull` and prebuilt deployment.
After `vercel pull` has prepared local settings and environment files,
`vercel build --prod` is local and receives no management token. Exact-
deployment HTTP smoke starts credential-free and may use only the explicit,
project-scoped bypass secret when deployment protection requires it. The public
browser smoke has no provider credentials and runs only after the exact
deployment checks succeed.

## Prepared ruleset delta — not activated

The minimal main ruleset change to prepare for the transition is:

- require pull requests for all changes to the default branch, including docs;
- retain strict up-to-date required check `verify`;
- require zero additional approving reviewers for the solo-developer path;
- retain zero bypass actors and no administrator bypass;
- disallow force pushes and branch deletion;
- preserve the existing main-only Production environment restriction.

No GitHub ruleset or environment setting is changed by this implementation.
The previous documentation-only direct-main exception is removed from the
repository guidance so documentation and effective policy do not conflict.
Before integration, the authorized repository owner must reconcile the
effective `main` ruleset to this prepared delta without adding approving
reviewers, bypass actors, or force-push permissions. That settings change is a
separate activation action and is not performed by this PR. Managed-runtime
evidence and first-production qualification remain release gates; they are not
prerequisites for code review or merge of an otherwise qualified PR.

## Dependency and activation hold

CLO-140 remains the owner of the Playwright/axe foundation and requirements;
CLO-214 wires that accepted implementation into the candidate gate without
creating a second synthetic build path. CLO-206 evidence is retained for
intervention, timing, rework, and authority observations. CLO-207 remains
binding for Vercel bypass-secret containment, MOD-01/02 and runtime
qualification, exact first-release qualification, and first-production evidence.

The current Production reviewer remains in place until the first automatic
release of the qualified implementation is independently reviewed and its
HTTP/browser evidence passes. Only then may the Founder authorize removal of
that temporary routine gate. No merge, release dispatch, deployment, provider
mutation, credential change, or reviewer removal is implied by this record.

## Recovery

Verification failure, cancellation, stale SHA, provider failure, or public-smoke
failure produces a failed release with retained evidence. There is no automatic
rollback. Recovery uses the same workflow with an exact current-main SHA after
fix-forward or qualification of a previously qualified non-compromised
revision; it never restores an unqualified or credential-compromised snapshot.
