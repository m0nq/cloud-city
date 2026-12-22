# Local browser-testing foundation Loop 1 — Local E2E execution envelope v0.2

Status: authorized bounded local implementation
Owner boundary: browser-testing foundation; relationship-experience feature behavior; signup/footer accessibility remediation

## Repository and Git boundary

- Worktree: `/Users/archimedes/Projects/cloud-city/mw-browser-testing-foundation-playwright-foundation`
- Branch: `mw/browser-testing-foundation`
- Base: `0909036c2096e4b6ef9d864ff9fd93b73e6f904c`
- Source candidate consumed: `be46530e5fe374d02e8875a865b550672e076cf4`
- No edits to main, the relationship-experience worktree, unrelated worktrees, or Git configuration.
- One local delivery commit is authorized after the scoped diff and gates are reviewed. No push, merge, deploy, CI change, or release approval.

## Runtime and dependencies

Use the pinned runtime explicitly:

```sh
export PATH=/Users/archimedes/.nvm/versions/node/v24.14.1/bin:$PATH
export COREPACK_HOME=/Users/archimedes/.cache/node/corepack
node --version                 # v24.14.1
corepack pnpm --version        # 11.9.0
```

Approved local dependency additions:

```text
@playwright/test 1.65.1
@axe-core/playwright 4.14.1
```

Chromium is the first browser. Firefox/WebKit and CI browser caching are deferred. Registry access was used only for the approved package installation; browser installation used Playwright’s download endpoint. No `.env*` file was copied and no real credentials were passed to the preview.

## Safe preview contract

The Playwright config starts:

- a loopback WordPress fixture at `http://127.0.0.1:4318`;
- a Next development preview at `http://127.0.0.1:3417` with `WORDPRESS_API_URL` pointed only at that fixture, blank MailerLite/analytics variables, and telemetry disabled.

The fixture supports `empty`, `populated`, `delayed`, and `failed` states through a local state endpoint. The browser slice blocks external requests, does not activate external links, and exercises only local validation. No valid MailerLite submission is attempted. This is not a claim of server-side provider isolation; a valid-submit test requires a separately approved server stub or denied egress.

## TDD and verification sequence

1. Add the direct runner and axe dependencies in the isolated worktree.
2. Add the deterministic fixture and preview configuration.
3. Add focused browser assertions for relationship behavior and event states.
4. Run the browser slice, then lint, typecheck, Jest, and exact build under Node 24.14.1.
5. Review the diff and evidence; commit only the approved local browser-testing-foundation delivery.
6. Stop before CI, Vercel, production smoke, valid provider delivery, or expanded browser matrix.

## Commands

```sh
cd /Users/archimedes/Projects/cloud-city/mw-browser-testing-foundation-playwright-foundation
export PATH=/Users/archimedes/.nvm/versions/node/v24.14.1/bin:$PATH
export COREPACK_HOME=/Users/archimedes/.cache/node/corepack
corepack pnpm install --frozen-lockfile
corepack pnpm e2e:playwright
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm test:runInBand
corepack pnpm build
```

## Stop conditions and ownership

Stop if the pinned runtime is unavailable, a browser download or registry action exceeds the approved local scope, a fixture contacts production, a test requires valid external submission, or the work expands into CI, production, or creative redesign. Native zoom, VoiceOver, physical-device behavior, animated-background contrast, provider delivery, and final experiential acceptance remain explicit Unknowns or human-owned checks. signup-footer-accessibility-remediation remains the owner of its signup/footer remediation; UI-quality-tooling-direction remains the reusable quality-tooling planning owner.
