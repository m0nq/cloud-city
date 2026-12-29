# Local browser-testing foundation Loop 1 — Local browser-testing foundation SDD v0.3

Date: 2026-11-29
Historical work-item context: maintained outside the repository
Initial consumer: relationship experience
Related owner: signup/footer accessibility remediation

## Decision

Deliver a dependable repository-local Playwright and axe foundation in the isolated `mw/browser-testing-foundation` worktree. The local production build served by `next start` is the default acceptance environment; development mode remains an explicit debugging opt-in. Keep Cypress installed and dormant, use the existing Chromium and axe packages, and defer CI/CD, production smoke and valid-provider testing.

The correction addresses the independent review of v0.2. It does not redesign relationship-experience, change A2 or Original 01, alter the original animated cloud system, or transfer signup-footer-accessibility-remediation ownership.

## Provenance and boundaries

- Repository: `m0nq/cloud-city`
- Worktree: `/Users/archimedes/Projects/cloud-city/mw-browser-testing-foundation-playwright-foundation`
- Branch: `mw/browser-testing-foundation`
- Feature base: `0909036c2096e4b6ef9d864ff9fd93b73e6f904c`
- Corrective input candidate: `77151fe9a111fba58844b4f56c47b1f9e2626cf9`
- Last verified remote `main`: `4bced56a720f07edd4416a4cd396cac4c873a12f`

The v0.2 documents remain preserved. This v0.3 document is the controlling corrective specification for the local increment. No application-source redesign, dependency upgrade, lockfile change, CI/CD change, shell/Git configuration change, push, merge, deploy, production credential access or valid external submission is included.

## Reconciled corrections

The earlier v0.2 wording was insufficient in these material ways and is superseded here:

- Production build plus `next start` is the default tested lifecycle. `CC_E2E_MODE=development` is explicit and optional because `next dev` caused repeated watcher pressure and generated transient `AGENTS.md` content.
- Axe scans cover the whole local homepage in both collapsed and expanded relationship states with the applicable `wcag2a` and `wcag2aa` tags. There is no whole-footer exclusion and no serious/critical-only filter. Confirmed inherited findings are individually fingerprinted, attributed to the existing owner and emitted as evidence; no new applicable violation may remain unresolved.
- Touch/coarse-pointer behavior, intermediate responsive widths, rapid pointer re-entry/exit, disclosure close/reopen persistence, focus visibility/obstruction and diagnostic evidence are required browser checks.
- Event states are exercised through separate production preview processes with a state-qualified loopback fixture URL. This avoids conflating Next fetch caching with fixture mutation and keeps empty, populated, delayed and failed results reproducible.
- Fixture startup, preview build/start, readiness, per-state process teardown and recognized transient Next-generated `AGENTS.md` cleanup are managed by the runner. Only processes started for the run are eligible for cleanup.

## Runtime architecture

The foundation uses the already installed exact versions:

- `@playwright/test` `1.65.1`
- `@axe-core/playwright` `4.14.1`
- pinned Node `24.14.1`, Corepack pnpm `11.9.0`
- local Playwright Chromium `1255` / Chrome for Testing `159.0.8154.6`

The default command starts a loopback WordPress fixture at `127.0.0.1:4318`, runs `next build`, and serves the candidate at `127.0.0.1:3417`. The application receives only the loopback GraphQL URL, blank provider and analytics variables, and disabled telemetry. Browser routing aborts non-loopback requests and blocks service workers. A browser interception is evidence of attempted and aborted client traffic, not proof that a server-side provider request could never occur.

Synthetic event state is selected by the fixture’s local state endpoint or by a state-qualified GraphQL URL used by a separately started `next start` process. Valid MailerLite submission, real analytics transmission, Partiful authentication/following, production credentials and production mutation are prohibited.

## Typecheck recovery

`next typegen` is supported and remains part of the reproducible typecheck lifecycle. The observed failure was caused by the base `tsconfig.json` including both `.next/types/**/*.ts` and `.next/dev/types/**/*.ts`; the latter supplied `AppRoutes = never` and conflicted with the production route declarations used by `.next/types/validator.ts`. The generated validator was not edited and diagnostics were not suppressed.

`tsconfig.typecheck.json` intentionally includes `.next/types/**/*.ts` and excludes `.next/dev`, while the package command runs `next typegen` followed by `tsc --project tsconfig.typecheck.json --noEmit --pretty false`. A clean run is the reproducible evidence. Next may normalize the base config while generating types; that generated formatting is not a semantic route-type workaround.

## Acceptance IDs

- `BROWSER-L2-PROD-01`: the default suite builds and serves the exact candidate in production mode, with readiness, diagnostics and teardown managed by the runner.
- `BROWSER-L2-TYPE-01`: `next typegen` plus the dedicated typecheck configuration passes without editing generated types or suppressing diagnostics.
- `BROWSER-L2-AXE-01`: whole-page `wcag2a`/`wcag2aa` findings are captured in the collapsed state and contain no unresolved new applicable violation.
- `BROWSER-L2-AXE-02`: the same policy runs after email disclosure expansion; inherited findings remain individually fingerprinted with their existing owner.
- `BROWSER-L2-KB-01`: keyboard activation reaches the CTA and disclosure, focus is visible and not materially obstructed, and invalid fields expose required/invalid/error associations.
- `BROWSER-L2-PERSIST-01`: closing and reopening the disclosure preserves entered synthetic values and geometry.
- `BROWSER-L2-TOUCH-01`: the coarse-pointer/no-hover context activates disclosure without hover dependence.
- `BROWSER-L2-REENTRY-01`: rapid pointer entry/exit recovers the arrow and preserves the Original 01 CSS/animation contract.
- `BROWSER-L2-RESP-01`: 1440×900, 1024×900, 390×844 and 320×568 preserve wrapping, no horizontal overflow and ornament bounds.
- `BROWSER-L2-MOTION-01`: the 520 ms sweep, directional arrow transition, 8 px glint, reduced-motion branch and forced-colors usability remain observable in computed browser styles.
- `BROWSER-L2-EVENT-01`: synthetic empty, populated, delayed-to-populated and failed event states remain distinct and visitor-readable; the transient loading skeleton remains covered by the existing EventsList Jest test because the production dynamic client boundary does not guarantee that frame is observable after navigation.
- `BROWSER-L2-DIAG-01`: console errors/warnings, page errors and browser request outcomes are captured; expected synthetic failure diagnostics are separated from unexpected application failures.
- `BROWSER-L2-NET-01`: a synthetic external request is observed as attempted and aborted with no external response or navigation; service-worker and valid-provider limitations remain explicit.

## Evidence policy

Automated evidence covers DOM behavior, keyboard/disclosure/focus, accessible names and state associations, responsive overflow and geometry, coarse-pointer behavior, computed motion contracts, synthetic event states, axe findings, request outcomes and page diagnostics. The axe result is not a WCAG conformance claim.

Inherited confirmed findings are reported individually with stable rule/element fingerprints and existing ownership. The current allowlist is limited to the known signup-footer-accessibility-remediation footer social-link name findings; it is not a blanket footer exclusion. Any new confirmed applicable finding fails the local acceptance check.

Native browser zoom, actual VoiceOver announcements, physical devices, comprehensive browser coverage, perceived animated-background contrast, provider delivery and final human experiential acceptance remain separate evidence requirements. Viewport resizing and accessibility-tree assertions do not prove native zoom or VoiceOver behavior.

## Verification and handoff

The required local gates are:

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm typecheck
corepack pnpm lint
corepack pnpm test:runInBand
corepack pnpm build
corepack pnpm e2e:playwright
```

The Playwright command is run at least twice with local retries disabled, and evidence records pass/fail, duration, diagnostics and cleanup. A failed or unavailable Chromium launch is not converted to a pass by retries. The final candidate is returned for fresh Loop 3 review; this specification grants no release, merge, push or production authority.

## Ownership and exclusions

browser-testing-foundation owns the reusable local browser foundation. relationship-experience owns feature-specific behavior. signup-footer-accessibility-remediation retains signup/footer remediation ownership. UI-quality-tooling-direction remains the planning owner for reusable UI-quality tooling. learning-cadence remains the learning cadence. CI/CD, later production smoke, server-side provider stubs, native assistive technology, physical-device validation and animated-background contrast investigation are later or human-owned work.
