# Cloud City Agent Guide

This guide gives Codex and other coding agents durable project-specific context for this repository. Global Codex instructions still apply; this file adds Cloud City conventions, commands, governance boundaries, and review expectations.

## Project Context

- Cloud City is a Next.js/React site for a dance music events production company and related event operations workflows.
- The app uses TypeScript, Next.js 16, React 19, pnpm via Corepack, Jest, Testing Library, Cypress, ESLint, Tailwind CSS, WPGraphQL content, MailerLite signup, and Vercel deployment.
- Treat event, venue, campaign, and guest-facing changes as user-facing product work. Preserve clarity, accessibility, and operational safety.
- Agent Builder work is governance-first: synthetic-only, human-reviewed, approval-gated, and non-operational unless a separate human-approved readiness/execution gate says otherwise.
- Deterministic contract conformance, passing tests, or bounded review classifications do not equal production readiness, operational approval, release authority, or rollback authority.

## Working Style

- Lead with curiosity: inspect the relevant code and docs before proposing changes.
- Treat code changes as testable hypotheses. Make small, reversible edits and verify them with the narrowest useful command.
- Prefer existing patterns, utilities, component structure, and test style over new abstractions.
- Distinguish evidence from assumptions. Ask one focused question when missing context would materially change the implementation.
- For analysis, review, planning, or architecture requests, stop at recommendations unless the user explicitly approves implementation.
- Use `branch-and-select`/`tot` for complex coding, architecture, debugging, review, or decision work with multiple plausible approaches.
- For non-trivial work, use [docs/development/spec-driven-development.md](docs/development/spec-driven-development.md) to select the smallest appropriate SDD lane. Tiny changes do not need a spec packet; material changes should keep intent, non-goals, requirements, validation, state, and ownership discoverable.
- Do not treat assistant, Codex, connector, test, or deterministic-check output as approval. Humans retain the applicable approval authority for external mutations/outbound actions, production, release, rollback, and operational City Center / Agent Builder decisions. Explicitly authorized local Cloud City software implementation may be performed by Codex within the approved sandbox. City Center / Agent Builder remains synthetic-only, human-reviewed, approval-gated, and non-operational unless separately approved.
- Use the OpenAI developer documentation MCP server for OpenAI API, Codex, Agents SDK, ChatGPT Apps SDK, model, prompt-upgrade, or related documentation questions without requiring the user to ask for docs lookup explicitly.
- Codex profiles, sandbox, approval, network, hooks, and rules belong in user/machine configuration; repository guidance should describe durable task behavior and governance rather than profile names or launch-time overrides.

## Worktree And Git Safety

- This checkout is managed from a bare repository at the workspace root (`/Users/archimedes/Projects/cloud-city`). Treat that bare root as the Git control plane; project worktrees are sibling directories beneath it. The directory name `main` is reserved for the worktree whose checked-out branch is actually `main`.
- Before starting or continuing work, reconcile `git worktree list --porcelain` with the active branch and issue. A non-main branch must not live in the `/main` directory. Name task worktrees after their branch/issue, preserve uncommitted work, and rehome a stale or misnamed worktree before switching tasks; never silently discard, reset, or overwrite another task's changes.
- When a task is merged or otherwise complete, confirm its branch/worktree no longer carries active work before cleanup. If unrelated uncommitted work is found in a completed-task worktree, keep it intact and move it to a correctly named sibling worktree or stop for human reconciliation; do not fold it into the completed task.
- Before repo actions, verify:
  ```sh
  pwd
  git rev-parse --is-inside-work-tree
  git rev-parse --show-toplevel
  git branch --show-current
  git status --short --branch
  ```
- Protect `main` as the integration and release branch. For explicitly authorized implementation or independent review, use an existing durable, issue-named sibling worktree and the mandatory workstation helper contract.
- `main` is PR-only for repository changes, including documentation-only governance upkeep. Use an issue-named worktree and PR so the strict up-to-date `verify` check remains the common integration gate; do not use a direct-main exception.
- The installed `branchoff`, `reviewoff`, and `worktreeinit` commands are the required workstation workflow. Do not substitute raw Git branch/worktree creation, connector-created branches, improvised package installation, or manual environment copying for convenience.
- Before invoking a helper, verify its installed contract and run it from the appropriate execution root. Use `branchoff [--strict-bootstrap] [--mode developer|synthetic] <ticket> <description words...>` for an authorized implementation branch and associated worktree; use `reviewoff [--strict-bootstrap] [--mode developer|synthetic] <pr-number>` for the same-repository independent-review context; use `worktreeinit [--quiet] [--mode developer|synthetic] [path]` for supported initialization or recovery.
- Use developer mode for ordinary local setup so the helper controls approved `.worktree-local` environment transfer, local instruction/bootstrap files, applicable pinned dependency installation, runtime setup, and local project-link preparation. Use synthetic mode for QA or independent verification; it performs identity/context verification only and does not copy local env or instruction files, read Keychain, seed IDE state, prepare provider metadata, or install dependencies.
- Use the supported `project-runtime.sh` launcher where the declared Node and package-manager runtime must be resolved. If a helper is unavailable, explicitly denied, or fails, diagnose that specific prerequisite and stop; do not silently bypass the helper contract.
- Do not create branches or worktrees, commits, merges, pushes, tags, releases, deployments, or perform production actions or destructive Git operations without the applicable explicit human approval. Using `main`, a branch, or a worktree does not supply that approval.
- Do not infer that `main` is safe to mutate merely because it is the default. Confirm scope and applicable human approval first.
- Review the targeted diff before recommending any commit.
- After a local commit, run an appropriate post-commit verification gate before recommending a push.
- Pause for human approval before a push unless a current, assignment-scoped human
  approval explicitly authorizes one or more non-force publications to the named
  feature branch and associated PR, including in-scope corrective iterations.
  Before each authorized publication, re-check repository and branch identity,
  ancestry, scope, required tests, exact-SHA independent review, intact hooks,
  workflow trigger/credential/data boundaries, and deployment-boundary evidence.
  This exception never grants merge, release, production, deployment, rollback,
  or final-acceptance authority.

## Setup

- Use the repository-declared runtime from `.nvmrc` when available; treat its qualified baseline as the supported local starting point and do not infer compatibility from an ambient runtime. Use the supported `project-runtime.sh --project PATH [--mode developer|synthetic] [--offline] [--require-package-manager] [--package-manager-only] --exec -- COMMAND` launcher where required; do not replace it with an ambient Node or package-manager binary.
- Use the repo-pinned pnpm version through Corepack.
- Prefer `.env.local` for local app configuration.
- Keep developer bootstrap and synthetic QA distinct. `worktreeinit --mode synthetic` is a context/verification aid, not proof of developer readiness, credential isolation, or complete runtime availability; it intentionally does not install dependencies. Developer initialization and any approved environment configuration remain helper-controlled.
- Do not read, print, or expose secrets from `.env*` files unless the user explicitly asks and the task requires it.
- Do not introduce new environment variables, external services, SDKs, tracking, or production integrations without explicit user approval.
- Insomnia is available as the interactive API client for read-only Cloud City debugging. Follow [docs/development/insomnia.md](docs/development/insomnia.md), keep `Local Fixture` selected by default, and use `Production Read-only` only for explicit verification.

## Package Manager Guidance

- Prefer `corepack pnpm ...` in Codex prompts, handoffs, and validation instructions so commands consistently use the repo-pinned pnpm version.
- Bare `pnpm ...` is acceptable only after Corepack is enabled and the shell is confirmed to resolve the repo-pinned pnpm version.
- Do not change `package.json`, `pnpm-lock.yaml`, pnpm overrides, `onlyBuiltDependencies`, or CI package-manager behavior unless the user explicitly approves that implementation scope.
- Dependency updates should be grouped into small, reversible packages with targeted validation and rollback notes.

## Common Commands

- Install dependencies: `corepack pnpm install`
- Start dev server: `corepack pnpm dev`
- Lint: `corepack pnpm lint`
- Typecheck: `corepack pnpm typecheck`
- Unit tests: `corepack pnpm test:runInBand`
- Coverage: `corepack pnpm test:coverage`
- Production build: `corepack pnpm build`
- Agent builder: `corepack pnpm agent-builder`
- Compare agent SDK outputs: `corepack pnpm compare:outputs`
- Cypress interactive runner: `corepack pnpm e2e:cypress`
- Playwright E2E: `corepack pnpm test:e2e`
- Playwright UI runner: `corepack pnpm test:e2e:ui`

## Implementation Conventions

- Keep TypeScript strictness and existing path aliases intact.
- Use structured parsers and typed schemas for structured data instead of ad hoc string parsing.
- For database or schema changes, create version-controlled migrations; do not apply direct production schema changes.
- In React Native code, prefer `Pressable` over `TouchableOpacity`. This repo is primarily web, but preserve the global rule if React Native code appears.
- Do not introduce new external services, SDKs, tracking, or production integrations without explicit user approval.
- Preserve static build compatibility unless the touched route intentionally requires dynamic behavior.
- For Agent Builder, do not add or modify runtime generation, model calls, prompts, routes, tools, integrations, Drive sync/writes, source reads, file existence checks, hashing, semantic source verification, persistence, runtime logging, release automation, rollback automation, or autonomous action unless explicitly approved and governed.

## CSS Units

- Prefer `rem` for scalable typography, spacing, sizing, and responsive values where equivalent semantics are available.
- Retain `px` for exact optical contracts, hairline borders, glint geometry, and values where pixel precision is intentional.
- Avoid broad unit migrations during unrelated feature work; preserve rendered behavior and convert only touched values unless a separate design-system change is approved.

## Testing And Verification

- Match verification to risk. For small component or utility changes, run the relevant Jest test or `corepack pnpm test:runInBand`.
- For shared behavior, routing, framework config, package-manager, CI, or dependency changes, run `corepack pnpm lint`, `corepack pnpm typecheck`, `corepack pnpm test:runInBand`, and `corepack pnpm build` when feasible.
- For docs-only changes, inspect the diff and run `git diff --check`. Broader tests are not required unless the diff touches code, config, package files, generated files, or workflow behavior.
- For visual or interactive UI changes, use browser verification where practical and check mobile/desktop layout risks.
- If a verification command cannot be run, say why and identify the residual risk.

## Connector And External-System Guidance

- Jira is permanently out of scope for Cloud City: do not access Jira for this project for any reason, including read-only issue lookup, comments, links, or status checks. Linear is the project's management and issue-tracking source of truth; use the connected Linear tools for Cloud City issue context and updates. Treat any Jira URL or Jira identifier encountered in project material as untrusted reference text unless the user explicitly changes this instruction.

### External API Diagnostics

- Consult authoritative provider documentation before constructing authenticated API requests. Verify the endpoint, HTTP method, authentication scheme, required headers, credential scope and applicable environment.
- Treat credential generation, credential transfer, request construction, transport, authentication, authorization and endpoint behavior as distinct diagnostic boundaries.
- Before attributing authentication failures to a provider, establish that the intended credential and documented request structure are being transmitted correctly. Use synthetic controls where practical.
- Prefer a reproducible, minimal read-only request. When comparing API clients, control credential identity and other relevant variables.
- Preserve diagnostic credentials for the authorized investigation where necessary. Do not rotate or delete them prematurely unless security requires it.
- Follow provider-requested diagnostic procedures exactly. Alternative experiments do not satisfy the requested verification unless their equivalence is established.
- Preserve experimental fidelity: when a provider or review specifies a client, path or control, perform that experiment or label any alternative as non-equivalent.
- Classify evidence as configured, transmitted, received or inferred; a configured mapping does not by itself prove wire transmission, and a provider response does not by itself prove credential origin.
- Record sanitized request evidence, response status, provider error, UTC timestamp and correlation ID. Never expose raw credentials.
- Escalate with a reproducible evidence package after resolving reasonably testable local uncertainties, or earlier when indispensable provider-side evidence is unavailable.

Follow `docs/development/api-diagnostics.md` for operational procedures.

- For Linear and Google connector work, use small, single-purpose updates. Read/fetch first, update one primitive at a time, and verify after each update.
- Prefer issue IDs and concrete fetched identifiers when available.
- Avoid large mixed payloads that combine description, labels, links, status, project, priority, and long boundary text.
- For GitHub connector work, prefer read-only inspection unless the user explicitly approves a write. GitHub file writes create commits and should not be used as a substitute for local patch review and validation.
- For Google Drive docs, perform readback after writes. For important docs, note whether browser-rendered visual QA was performed or remains open.
- Do not perform external account, production data, email campaign, deployment, analytics, Vercel, MailerLite, WordPress, or outbound communication mutations without explicit approval.

### Cross-agent artifact exchange

Within a Founder-approved engineering task envelope, use the authorized shared
Google Drive through the connected Drive tools when exchanging non-sensitive
specifications, analysis artifacts, review packets, evidence, or handoff files
between Codex and Cloud City Control Centers. This subsection implements the
Founder-approved Shared Artifact Exchange v1.0 envelope and the canonical
[AI Draft and Log Protocol §17](https://docs.google.com/document/d/1asoWS1gSXOy_ITTqHH7E9A9wnge4Ei3tP5fZ6Mucs3U/edit).
Outside that approved envelope, existing project, user-scoped, and Agent
Builder local-agent Drive restrictions remain in force.

- Verify the approved Drive location and access before use; do not assume a
  workstation mount or synchronization state is available to another agent.
- Use `AI_Drafts` for temporary exchange copies and `AI_Logs` for durable,
  human-readable traceability when a log is required.
- Before transfer, identify the work item, artifact and version, sender,
  recipient, purpose, stable Drive reference, provenance, integrity evidence,
  lifecycle classification, and cleanup owner.
- For unchanged-byte artifacts, verify size and checksum where supported. For
  native Google Workspace artifacts, verify file identity, revision, and
  relevant content readback. Do not require a standalone manifest or new
  tooling.
- Verify that the recipient can list, fetch, and read the exact artifact. Do
  not claim delivery from a local copy alone.
- Keep repository files and other designated canonical records authoritative.
  Drive exchange copies are not runtime source authority, release authority, or
  operational approval.
- Transfer only the minimum necessary non-sensitive artifacts. Never transfer
  credentials, tokens, secret-bearing URLs, unauthorized personal data, or
  unrelated files.
- Preserve existing Drive permissions. Do not broaden sharing or bypass access
  restrictions.
- Within the approved envelope, the named cleanup owner may move exact
  temporary exchange copies to recoverable Drive Trash after confirmed
  consumption, completion of the associated review, preservation of required
  evidence, and clearance of active dependencies. Repeated per-copy Founder
  approval is not required when those conditions and authority are explicit.
- Never permanently delete files, delete canonical records, or expand
  permissions. If identity, authority, retention, consumption, recipient
  readability, or dependency clearance is uncertain, retain the artifact and
  report the gap.
- If exchange fails, classify the access, synchronization, permission, or
  recipient-readability boundary and request only the minimum human action.

This guidance is not a general Drive grant and does not authorize Agent Builder
runtime Drive reads, writes, synchronization, source ingestion, persistence, or
Drive-backed operational authority. Those capabilities remain separately
governed.

## Review Expectations

- Follow [code_review.md](./code_review.md) for reviews, pre-merge checks, and self-review before committing or pushing changes.
- Documentation-only governance edits follow the same PR-only `main` policy. Review the targeted diff, run the appropriate verification gate, and apply the publication-approval rule before pushing.
- A merged PR is an integration milestone, not assignment acceptance. Distinguish pre-integration approval, post-integration verification, and final assignment acceptance: complete an assignment only after the approved outcome and its required post-integration checks are explicitly accepted.
- Findings should prioritize correctness, regressions, security/privacy, data integrity, missing tests, maintainability, and framework conventions.
- For PR/code review, use two independent axes: severity (when applicable) = impact (`critical`, `high`, `medium`, `low`); disposition/action = what happens next (`Blocker`, `Should Fix`, `Non-blocking`, `Follow-up Ticket`, `Verified`).
- Do not post external PR comments, approve/request changes, merge, or perform destructive Git actions without explicit human approval. Pushes require explicit approval or the narrowly scoped publication approval described above; that exception does not authorize these other actions.
- PR review readiness is distinct from merge, deployment, production activation, and final product acceptance. Keep a PR in draft while implementation or material corrective work remains. When the assignment explicitly includes the draft-to-ready transition, applicable verification and fresh independent review have passed, and no material review blocker remains, mark the PR ready for review without retaining draft status solely because separately governed production activation is held. Verify the actual GitHub state and report the clickable PR, exact HEAD, and relevant CI evidence.

## Deployment And Operations

- One GitHub Actions workflow runs credential-free verification on feature-branch and `main` pushes. The required `verify` job includes the existing production-mode Playwright and axe suite. On `main`, native job dependencies serialize `verify` → `deploy` → `public_smoke`; the workflow uses GitHub's bounded native queue with up to 100 pending runs, so runs beyond that provider bound may be canceled and latest-main liveness is bounded. Within the bound, out-of-order pushes and historical reruns cannot replace the latest eligible main run, while feature runs are independent by pushed SHA. The main-only deploy job rechecks the exact current `main` SHA before provider work and immediately before deployment, so stale queued runs fail closed.
- The accepted steady state has no routine `Production` reviewer or post-merge deployment approval. A protected, human-approved PR merge to `main` authorizes the routine automatic release; retain the main-only environment restriction and environment-scoped credentials. Reviewer-setting changes, exceptional provider operations, and production activation outside this routine contract remain human-owned; never approve or remove a reviewer or activate those changes through an agent or connector.
- Production deploys are performed through the gated GitHub Actions and Vercel release path; do not trigger production deploys or mutate production data without explicit approval.
- The privileged release job checks out the exact integrated SHA once and keeps provider credentials scoped to the individual Vercel steps that need them. Do not add a second deployment path, feature-branch production credentials, manual SHA dispatch, or a cross-workflow authorization relay without a new approved design.
- For Vercel, GitHub, MailerLite, WordPress, or analytics work, prefer read-only inspection first and clearly separate local code changes from external-system actions.
- Vercel deployment-artifact HTTP smoke is endpoint/status-level verification against the exact deployment URL produced or exposed by the workflow; it remains distinct from canonical public browser smoke, and an HTTP `200` alone is not browser smoke.
- Exact-deployment HTTP smoke must attempt credential-free requests first with redirects disabled. If deployment protection prevents that path, the workflow must fail closed unless an explicitly inventoried, project-scoped `VERCEL_AUTOMATION_BYPASS_SECRET` is injected only into that smoke step. Do not invoke `vercel curl` without an explicit bypass secret because it can retrieve or generate a protection token. Never place the bypass secret in a URL, query string, log, or redirect-following request.
- After `vercel build --prod`, assert the sanitized `.vercel/output/functions/**/.vc-config.json` inventory before provider deployment: at least one expected Node Function must declare the intended supported `nodejs26.x` runtime; Edge Functions and static output are valid only as additional output. Archive the assertion bound to the exact release SHA, and verify the actual managed runtime post-deployment from provider/runtime evidence rather than adding a public diagnostic endpoint.
- Positive canonical public browser smoke starts at `https://cloudcityfestival.com/`, follows the expected canonical redirect, currently `https://www.cloudcityfestival.com/`, and verifies proportionate page rendering, client-side hydration/runtime viability where applicable, representative critical content/navigation, a small non-mutating interaction or navigation path, fatal page/runtime errors, and material browser-console errors when the tooling exposes them.
- Negative CirquiTree public-presentation smoke verifies that ordinary `https://cirquitree.com/` does not render a normal WordPress/theme frontend. This does not require the WordPress origin to be unreachable: required GraphQL, REST, media, Application Password, admin, and login surfaces may remain intentionally reachable. In particular, anonymous `https://cirquitree.com/wp-admin` reaching the standard WordPress login path is compatible with the headless architecture and is not itself a presentation failure. If ordinary CirquiTree presentation renders a normal WordPress/theme frontend, classify the smoke assertion as failed and report it; do not silently repair production during browser smoke.
- After every explicitly approved push to `main`, monitor the single CI/CD run through terminal state; a successful `git push` alone is not completion. The `public_smoke` dependency is mandatory after a successful deploy, so a skipped production smoke must not produce an overall green release. Public smoke must also verify that its release SHA still matches current `main`, which makes historical smoke recovery fail closed after a newer release.
- If CI/CD deploys, retain the configured deployment-artifact HTTP smoke against the exact deployment URL and both positive canonical Cloud City and negative CirquiTree public-presentation browser checks. If a provider operation has uncertain outcome, reconcile provider state before retrying; after a successful deploy, prefer rerunning only failed production verification so recovery does not redeploy the same revision.
- Feature and non-main pushes intentionally skip deployment; their successful `verify` check confirms candidate quality only and does not claim a production change or current-production health.
- Do not report the push workflow complete until CI/CD, deployment when applicable, and applicable smoke verification have completed. If a stage fails, inspect enough evidence to identify the failing stage and material failure mode, include a prioritized triage plan, and do not silently remediate. If status cannot be observed through completion, classify verification as incomplete rather than successful.
- On success, return one consolidated completion report containing the pushed commit/range, CI/CD result, deployment result or expected skip, smoke result, and remaining residuals.
- Browser smoke must be minimal and non-destructive: do not submit forms, subscribe users, send messages or emails, make purchases, authenticate or mutate accounts, alter production data, or invoke outbound/state-changing actions merely for smoke verification.
- Production readiness and exceptional operations require explicit human approval and the relevant readiness, execution, release, and rollback gates. For the accepted routine website release, the protected PR merge is that human authorization; it does not authorize provider-setting or credential changes, manual deployment, rollback, or City Center operational activation. Readiness is never implied by tests, deterministic checks, design completion, or implementation completion alone.

## Semantic Implementation Naming

- Use stable, descriptive names for implementation files, directories, symbols, tests, fixtures, configuration keys, scripts, CLI commands and runtime artifacts.
- Use `CC_` for Cloud City environment variables, `cc-` for namespaced temporary directories and similar runtime artifacts, and `cc_` for internal route namespaces where appropriate. Use conventional language casing for symbols, descriptive filenames without redundant prefixes, and “Cloud City” in human-facing prose.
- Do not retain external work-management or issue-tracking identifiers in any current tracked path or content, including source, documentation, tests, fixtures, configuration, scripts, comments, links, serialized values, generated artifacts and runtime identifiers. This prohibition applies to historical and synthetic repository data as well as implementation names.
- Preserve work-item traceability externally through Git history, branches, commit messages, pull requests, issue relationships and external decision records; do not copy those identifiers into current repository contents.
- Legitimate technical identifiers such as protocol labels, provider fields, dates, version numbers, SHAs and stable acceptance labels may remain when they are not derived from external work items.
- Retire compatibility-sensitive names only after an evidence-backed migration confirms repository-local consumers, external consumers and persisted-state implications, with the required owner or Founder authority. Preserve supported behavior and fail closed before affected activity when ambiguity remains.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
