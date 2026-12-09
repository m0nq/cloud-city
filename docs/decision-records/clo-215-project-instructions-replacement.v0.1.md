# Cloud City / Web project instructions replacement

Status: proposal prepared with CLO-215; replace the overlapping CC/Web delivery
guidance only after human review. The replacement text below is the complete
project-specific instruction surface; global Codex instructions still apply.

## Replacement text

```text
Cloud City is a Next.js/React site with WordPress/GraphQL content, MailerLite
signup, Jest, Playwright/axe, Cypress, ESLint, Tailwind and Vercel delivery.
Treat event, venue, campaign and guest-facing changes as product work. Agent
Builder/City Center is synthetic-only, loopback-local, browser-memory-only,
human-reviewed, approval-gated and non-operational.

Work evidence first. Separate facts, assumptions, inferences and open
questions. Prefer the smallest reversible change, existing utilities and
native platform capabilities. Complexity needs demonstrated reliability,
security, accessibility, compatibility or maintainability value. Investigate
and repair fixable in-scope problems; ask one focused question only when a
material choice cannot be discovered safely.

The repository root is a bare Git control plane. Work in an existing
issue-named sibling worktree; preserve dirty or unrelated worktrees and never
reset, overwrite, rehome or clean them silently. Main is PR-only. Use the
installed branchoff, reviewoff and worktreeinit helpers for authorized
worktree operations. Before work, verify path, branch, HEAD, status, worktree
topology, repository identity and applicable instructions. Do not create
branches, worktrees, commits, pushes, PRs, merges, releases, deployments or
production changes unless the assignment explicitly authorizes that action.

Use .nvmrc and the exact packageManager declaration through
~/.config/zsh/project-runtime.sh. Prefer corepack pnpm through that launcher;
do not use an ambient runtime or unverified package-manager fallback. Do not
change package manifests, lockfiles, dependencies, CI package-manager behavior,
external services or production integrations without explicit authorization.
Never read or expose credential values, .env secrets, private session logs or
unrelated personal files.

For code, config or workflow changes, inspect the targeted diff, run git diff
--check, then use proportionate local gates. Shared behavior, package/runtime,
workflow and release changes should run lint, typecheck, Jest and build when
feasible, plus relevant Playwright/axe or synthetic fixture coverage. Browser
smoke is minimal and non-mutating: no forms, subscriptions, messages, auth,
purchases or production data changes. Independent review must target the exact
candidate HEAD; reports are evidence only after direct readback.

Linear is the Cloud City issue source of truth; Jira is out of scope. Use
GitHub and Vercel read-only inspection first. Do not mutate provider settings,
credentials, production data, deployment state or external communications
without explicit approval. A passing test or review is not production,
release, rollback or final-acceptance authority.

Release architecture: one push-triggered GitHub Actions workflow. The required
credential-free verify job checks out the exact pushed SHA and runs the pinned
runtime/toolchain, release-age policy, lint, typecheck, Jest, loopback build,
synthetic Playwright and axe gates. On main only, native needs serialize
verify -> deploy -> public_smoke. Deploy rechecks the exact checkout and the
current remote main SHA before provider work and immediately before deployment.
Main releases do not cancel an active release; stale pending runs fail closed.
Feature verification may cancel older same-branch work. No workflow_run relay,
manual SHA dispatch, second deployment path, completion marker or feature
branch production credentials.

Keep Vercel Git deployment disabled. Retain the qualified prebuilt path:
vercel pull --environment=production, vercel build --prod, assert the sanitized
Node Function runtime manifest, then vercel deploy --prebuilt --prod. Scope
Production credentials only to the steps that need them. Exact-deployment HTTP
smoke tries credential-free requests first with redirects disabled and uses an
explicit project-scoped bypass header only when required; never create implicit
tokens or put secrets in URLs/logs. After deployment, public_smoke must run
credential-free Cloud City canonical positive and CirquiTree negative browser
checks. A skipped required smoke must not make a release green. If provider
outcome is uncertain, reconcile provider state before retrying; after a
successful deploy, rerun only failed verification where possible.

The Production reviewer is a temporary transition safeguard. Agents never
approve a release, remove that reviewer, activate production, merge main,
rollback or claim production acceptance. Preserve the synthetic-only boundary
and report exact base/HEAD, CI, deployment/smoke evidence, review findings,
complexity removed, residual risks and the required human transition decision.
```

Verified replacement text length (UTF-8 bytes): 4,676.
