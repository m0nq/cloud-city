# Local browser-testing foundation Loop 1 — Local browser-testing foundation SDD v0.1

Date: 2026-11-28
Historical work-item context: maintained outside the repository
Initial consumer: relationship experience
Related accessibility ownership: maintained outside the repository
Related planning: UI-quality-tooling-direction tool-selection criteria and the repository Playwright direction record
Status: proposal only; no implementation or dependency authorization

## Purpose and decision

Define the smallest reusable local browser-testing foundation that can reduce recurring manual regression work without weakening human visual, native zoom, or screen-reader acceptance. Playwright is the repository’s recorded future direction. Cypress remains installed but dormant, with no active specs or CI gate. This SDD does not install Playwright, axe, browser binaries, or any new dependency.

The first consumer should be a narrow relationship-experience relationship journey: render the actual homepage context, exercise the Partiful-first disclosure, verify keyboard/focus semantics, inspect responsive geometry, and run a supplemental axe scan. It should not become a generalized visual-regression suite or a replacement for Founder/Design acceptance.

## Current evidence

- Node `24.14.1` and pnpm `11.9.0` are available through the pinned local runtime path; the default shell currently resolves Node `26.13.1` and has no `corepack` command, so the pinned environment must be activated explicitly.
- Jest 30, Testing Library, Cypress `14.5.4`, and `tsx` are installed in the repository.
- `cypress.config.ts` points at `http://localhost:8000`, but no Cypress specs exist.
- There is no direct `@playwright/test`, `@axe-core/playwright`, or `axe-core` package contract in `package.json`; `axe-core` appears only transitively in the lockfile and must not be relied upon as a direct API.
- Existing Jest tests already cover signup validation, accessible names/required/invalid/error associations, pending/confirmation/provider failure, duplicate-submit protection, disclosure behavior, Partiful hierarchy, and event loading/populated/empty/failure branches.
- The repository decision record prefers Playwright for future preview smoke, route E2E, cross-browser confidence, and later accessibility checks, while explicitly withholding implementation approval.

## Proposed smallest architecture

After separate approval, add one repository-local Playwright package/config and one narrow first-slice spec. Use the Playwright test runner plus its supported axe integration (`@axe-core/playwright` or the then-current maintained equivalent) rather than adding a second browser framework. Keep Cypress dormant until a separate cleanup/migration decision.

The first slice should:

1. start a deterministic local production build or approved local preview;
2. use a loopback WordPress fixture for synthetic empty, populated, delayed, and failed event responses;
3. use a server-side disposable provider stub or denied outbound egress before any valid-submit path is considered;
4. run Chromium first, then add Firefox/WebKit only when the browser matrix and runtime cost are justified;
5. assert behavior and accessibility semantics rather than screenshots or CSS implementation details;
6. retain trace, console, page-error, and failure metadata sufficient for triage.

## Proposed coverage and acceptance IDs

- `BROWSER-L1-KB-01`: keyboard order reaches Partiful and the native disclosure; activation works without a pointer; focus is visible and does not cause overflow.
- `BROWSER-L1-A11Y-01`: accessible names, roles, labels, required/invalid states, error IDs, and form-level error associations are present in the rendered tree.
- `BROWSER-L1-ARIA-01`: an ARIA snapshot is used where it adds stable structure evidence; it is not presented as proof of VoiceOver announcements.
- `BROWSER-L1-RESP-01`: 1440×900, intermediate desktop, 390×844, and 320×568 preserve wrapping, no horizontal overflow, stable disclosure reflow, and ornament width/proportion.
- `BROWSER-L1-MOTION-01`: computed Original 01 declarations remain exact; reduced motion suppresses the sweep, arrow transition, and glint.
- `BROWSER-L1-FORCED-01`: forced colors preserve usable control, focus, and text contrast without depending on decorative gradients.
- `BROWSER-L1-TOUCH-01`: a touch/no-hover context retains usable activation and does not depend on hover-only motion.
- `BROWSER-L1-REENTRY-01`: rapid pointer entry/exit does not leave an invalid persistent optical state.
- `BROWSER-L1-EVENT-01`: synthetic loading, empty, populated, and failure states are distinct and visitor-readable.
- `BROWSER-L1-FORM-01`: synthetic invalid, pending, provider-failure, confirmation, and duplicate-submit cases preserve existing provider boundaries and do not send external data.
- `BROWSER-L1-AXE-01`: an axe scan reports zero unreviewed serious/critical violations for the tested route, with documented exclusions and manual follow-up.

## Evidence boundaries

Fully automatable: DOM behavior, keyboard/disclosure/focus, accessible names and associations, responsive layout/overflow, media-emulation branches, synthetic event/form states, exact computed-style contracts, console/page errors, and a supplemental axe scan.

Partially automatable: rapid pointer re-entry, perceived optical motion, canvas/animated-background contrast, and cross-browser rendering. These require deterministic fixtures or computed measurements plus human interpretation. Axe and CSS color calculations do not prove contrast through every animated particle frame.

Human or native checks: true browser zoom, actual VoiceOver announcements and rotor behavior, physical touch devices, assistive-technology combinations, perceived design acceptance, and real provider delivery. Viewport resizing is not native zoom; an accessibility tree is not a screen-reader transcript.

## Future CI relationship

browser-testing-foundation should eventually use a layered model: a release-blocking pre-production suite against a locally served production build or immutable preview, followed by a smaller non-mutating post-deploy browser smoke. Existing HTTP route checks remain a separate signal. A `200` response is never browser smoke. Deployment cannot be reported complete when required browser gates fail or cannot be observed.

The first local slice must prove stable evidence before CI enforcement. No production credentials, production signup, analytics mutation, Partiful authentication/following, or shared mutable test data is permitted.

## Risks and exclusions

Do not add broad screenshot comparison, a second Cypress/Playwright parallel program, permanent test-only production abstractions, or generalized accessibility remediation under relationship-experience. signup-footer-accessibility-remediation retains signup/footer remediation ownership. UI-quality-tooling-direction remains the tool-selection planning owner; this SDD is a bounded browser-testing-foundation proposal, not a UI-quality-tooling-direction completion claim. learning-cadence’s learning cadence remains separate.

Approval of this SDD alone does not authorize package changes, browser downloads, CI changes, production smoke, or release approval.
