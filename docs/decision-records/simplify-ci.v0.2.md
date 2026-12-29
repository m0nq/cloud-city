# CI-simplification — Simplify CI/CD v0.2

Status: accepted; the production baseline was delivered and qualified by run
[#263](https://github.com/m0nq/cloud-city/actions/runs/48403901360) at the
integrated revision `ba127ef13959b59ed98bbed62dd3f2d826f25af5`.

The transition procedure below is historical provenance and is superseded by
the accepted automatic release contract. Routine release authorization is the
protected human merge to `main`; the temporary Production reviewer and a
separate post-merge deployment approval are not required.

Provenance: Founder-approved SDD v0.2 and implementation envelope in
the corresponding external work-item record,
with candidate base `a9f68870ae34e0fc1270e400d818c17e9e174b4e` in the historical review record.
The exact candidate HEAD is intentionally resolved from the PR at review and
handoff time so later amendments cannot leave a stale self-reference in this
record; the superseded pre-v0.2 candidate was `712dca127fcebbe5e9eca20492629e62d06242fc`.

## Decision

Use one push-triggered GitHub Actions workflow with the native dependency
chain `verify` → `deploy` → `public_smoke`.

- `verify` checks out the exact pushed SHA, remains credential-free, and keeps
  the pinned runtime/toolchain, release-age, lint, type, Jest, loopback build,
  synthetic Playwright and axe gates.
- `deploy` is main-only, requires `verify`, checks the exact checkout and
  current remote `main` SHA before provider work and immediately before
  deployment, then builds and deploys the exact prebuilt Vercel artifact.
- `public_smoke` requires `deploy`, checks out `needs.deploy.outputs.release_sha`,
  and fails closed unless that SHA is still current `main` before running the
  credential-free Cloud City positive and CirquiTree negative browser smoke.
  This preserves smoke-only recovery without redeploying, while preventing an
  older rerun from qualifying public production after a newer release.
- Main releases use GitHub's native `queue: max` concurrency. This retains
  pending eligible runs up to the provider's bounded queue (currently up to
  100 pending runs) instead of allowing the default single pending run to
  replace the latest candidate. Runs beyond that bound may be canceled, so
  liveness is bounded rather than a guarantee for every historical rerun.
  Stale runs still fail at the current-main guards. Feature runs use a unique
  pushed-SHA group and remain independent.

## Evidence-backed alternatives

Vercel-managed remote build/Git promotion remains rejected. The read-only
provider context confirms the linked `cloud-city` project on the team's Hobby
plan, production/preview deployment-URL SSO protection, and a current
production deployment matching `main` at `a9f6887`. The provider context does
not establish an equivalent required-check-aware, test-before-provider-build
guarantee. The repository's `vercel.json` retains
`git.deploymentEnabled: false`, leaving one qualified external-pipeline path;
no provider experiment or setting mutation was authorized.

The old two-workflow `workflow_run` path is historical provenance only. Its
observed run `48335327573` deployed successfully and passed exact HTTP smoke,
but its public browser smoke job was skipped while the overall run was green.
The prior causal root cause remains a hypothesis, not a proven mechanism; the
current decision is based on the direct observed false-green state and the
native dependency correction.

## Simplification and safeguards

Removed one workflow, six authorization/checkout/marker scripts, two
cross-workflow checkout roots, manual exact-SHA dispatch and completion-marker
machinery. Retained exact revision/current-main checks, pinned tooling,
release-age policy, main-only environment credentials, runtime manifest
assertion, exact-deployment HTTP smoke, public browser smoke, synthetic-only
City Center boundaries and Vercel Git deployment disablement.

Current controls independently observed for transition planning:

- GitHub ruleset `1270657` is active on the default branch with strict required
  `verify` (Actions integration `15368`), PR-only integration, zero required
  approvals, deletion/non-fast-forward protections and no bypass actors.
- GitHub `Production` has a custom branch policy and a required reviewer
  (`m0nq`); `Preview` has no reviewer. This remains a human transition
  safeguard and was not changed.
- Vercel's linked project is still `cloud-city` under the team's Hobby plan;
  the latest provider deployment is READY for the exact current main SHA.

## Historical transition procedure — superseded

The following steps preserve the pre-acceptance transition sequence only. They
are not active requirements and do not authorize a reviewer-gated release,
manual dispatch, duplicate deployment, new security cycle, or agent execution
of human-owned settings changes. The accepted current sequence is protected
human merge → automatic exact-revision verification → automatic deployment →
mandatory production verification.

1. Founder/CC Web accepts the historical exact candidate and the hosted `verify`
   result; this is review readiness, not production acceptance.
2. Read-only verify that no legacy release workflow is pending or active, and
   reconcile historical reruns, skipped-smoke evidence and any uncertain
   release outcome before authorizing a transition. Do not treat a queued,
   active or historically ambiguous legacy release as cleared by this PR.
3. release-qualification-baseline owners resolve or explicitly disposition its remaining Vercel
   bypass-secret, security/version, managed-runtime, first-release and final
   product-acceptance obligations. continuous-deployment remains the historical CD intent
   and implementation provenance; do not duplicate its incident recovery.
4. A human explicitly authorizes one transition release. Keep the current
   Production reviewer in place for that release; no agent removes or approves
   it.
5. Merge the accepted PR through the protected main path and monitor the one
   workflow to terminal state: `verify`, deploy, exact HTTP/runtime evidence,
   and actual public smoke. Expected first-release evidence is the exact
   merged SHA, Vercel deployment ID/SHA, runtime manifest, HTTP evidence,
   browser report with four checks, and terminal job conclusions.
6. Reconcile that evidence in release-qualification-baseline and obtain Founder acceptance. Only a
   separately authorized human may then remove the routine reviewer and close
   or transfer continuous-deployment/207 obligations; the candidate does not perform those
   actions.

This historical record did not itself authorize merge, deployment,
provider-setting or credential changes, rollback, reviewer removal, or
production activation. The accepted outcome and final evidence are recorded
in CI-simplification; exceptional operations remain separately human-governed.

## Project-instruction provenance

The replacement linked below was reworked against the current CC / City Center
Delivery Control Center V7.2 text retrieved from the CC / Web ChatGPT project,
plus the canonical Drive operating blueprint, Linear operating rules, Founding
Charter, CC / Design project instructions and current repository `AGENTS.md`.
It preserves the source hierarchy, mission/authority, three-loop method, Dot
coordination boundary, evaluation/recovery rules, UX/data governance, Drive
responsibilities and prompt convention without copying all repository-local
mechanics.

[CC / Web project-instructions replacement v0.2](./project-instructions-replacement.v0.2.md)
is 7,984 Unicode characters and 7,988 UTF-8 bytes, under the approved
8,000-character limit.

This v0.2 record supersedes the unqualified v0.1 implementation record; the
continuous-deployment record remains historical provenance.
