# Local browser-testing foundation Loop 1 — Local E2E execution envelope v0.1

Status: proposed boundary only; no execution authorized by this document
Consumer: relationship experience
Owner boundary: browser-testing foundation; relationship-experience feature behavior; signup/footer accessibility remediation

## Proposed repository isolation

Do not add the foundation to the relationship-experience feature branch during this investigation. After separate approval, create a fresh sibling worktree from the then-confirmed Cloud City `main` baseline, for example:

```text
/Users/archimedes/Projects/cloud-city/mw-browser-testing-foundation-playwright-foundation
branch: mw/browser-testing-foundation
```

The exact base SHA must be recorded at execution start. relationship-experience may be the first consumer fixture, but its source branch and worktree remain independently governed. No branch/worktree is created by this proposal.

## Required authorization before implementation

Separate approval is required for each applicable mutation:

- add `@playwright/test` and the selected axe integration as dev dependencies;
- update `pnpm-lock.yaml` through the approved frozen package-manager workflow;
- download or provision Playwright browser binaries;
- add config, fixtures, specs, scripts, reporters, or test artifacts;
- open registry or browser-download network access;
- add or modify CI workflows, Vercel preview/deployment gates, or production smoke;
- add any server-side disposable provider stub or denied-egress harness.

No `.env*` copying, credential bootstrap, shell/Git configuration repair, production account access, or live provider submission is allowed.

## Proposed red–green–refactor sequence

1. **Red:** define one deterministic homepage/relationship spec and one fixture contract for event states; confirm the failure is meaningful.
2. **Green:** implement the smallest runner/config/fixture wiring and one browser path.
3. **Red/green:** add keyboard/disclosure, accessible semantics, responsive overflow, media emulation, motion contract, synthetic form/event, and axe assertions in separate focused increments.
4. **Refactor:** consolidate only demonstrated duplication; avoid a page-object framework until repetition is evidenced.
5. Run the pinned lint, typecheck, Jest, build, and browser checks; retain actionable traces on failure.
6. Stop for human review before CI, production smoke, broad browser matrix, or expanded route coverage.

## Environment and network contract

Use the pinned runtime explicitly:

```sh
export PATH=/Users/archimedes/.nvm/versions/node/v24.14.1/bin:$PATH
export COREPACK_HOME=/Users/archimedes/.cache/node/corepack
corepack pnpm --version
node --version
```

Prefer a locally served production build or an approved non-production preview. Use loopback fixtures for WordPress and synthetic event states. For form tests, use Jest provider mocks for deterministic unit behavior and a server-side disposable stub or denied outbound egress for browser valid-submit behavior. Browser interception, CSP, and blocked client navigation are not proof that the server cannot reach MailerLite or analytics.

Network permissions should be limited to the package registry during explicitly approved dependency installation and localhost during the first slice. CI network, Vercel preview, browser downloads, and production browser smoke require separate approval and documented allowlists.

## Gates and responsibilities

Proposed local gates:

```sh
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm test:runInBand
corepack pnpm build
corepack pnpm exec playwright test
```

The first four gates remain the existing Cloud City repository gates. The Playwright gate is proposed and cannot be run until its package and browsers are separately approved. CC / Web owns technical verification; CC / Design and Marketing evaluate contextual experience; signup-footer-accessibility-remediation owns its bounded accessibility remediation; the Founder retains final experiential acceptance and release/integration authority.

## Stop conditions

Stop and return an evidence-based handoff if the pinned runtime cannot be established, browser binaries require unapproved network access, isolation cannot be proven, the fixture would contact production, an assertion depends on a brittle screenshot or implementation detail, a required check is unavailable, or the work expands into dependency/CI redesign. Unknown native zoom, VoiceOver, physical-device, and animated-canvas evidence must remain explicitly Unknown.

No commit, push, merge, deploy, production mutation, or release approval is implied. A future local commit requires explicit Founder authorization after the scoped diff and gates are reviewed.
