# CLO-140 Loop 1 — Local browser-testing foundation SDD v0.2

Date: 2026-11-29
Issue: [CLO-140](https://linear.app/cloud-city-fest/issue/CLO-140/cicd-add-playwright-e2e-gates-around-vercel-deployment)
Initial consumer: CLO-171 relationship experience
Related owner: CLO-174 signup/footer accessibility remediation

## Decision

Deliver the smallest repository-local Playwright and axe foundation in a separate stacked worktree. Keep Cypress installed and dormant. Use Chromium first, deterministic loopback WordPress fixtures, safe browser navigation, and behavior-based assertions. Do not add CI, production smoke, valid provider submissions, screenshot comparison, or generalized accessibility remediation.

Base: CLO-171 governance revision `0909036c2096e4b6ef9d864ff9fd93b73e6f904c`
Worktree: `/Users/archimedes/Projects/cloud-city/mw-CLO-140-playwright-foundation`
Branch: `mw/CLO-140-playwright-foundation`

## Implemented foundation

- `@playwright/test` `1.65.1`, exact dev dependency.
- `@axe-core/playwright` `4.14.1`, exact dev dependency.
- Playwright Chromium `1255` / Chrome for Testing `159.0.8154.6` in the local browser cache.
- `playwright.config.ts` with one worker, Chromium, retained failure traces, safe environment variables, and two loopback web servers.
- `scripts/clo-140-wordpress-fixture.mjs` serving synthetic empty, populated, delayed, and failed GraphQL responses on `127.0.0.1:4318`.
- `e2e/clo-171-relationship.spec.ts` covering responsive geometry, disclosure, keyboard/focus, form validation semantics, Original 01 contracts, reduced motion, forced colors, event states, axe severity, and external-request prevention.
- `e2e:playwright` and `e2e:clo-171` scripts.

## Acceptance IDs

- `CLO140-L1-RESP-01`: supported widths preserve wrapping, no horizontal overflow, disclosure reflow, and ornament bounds.
- `CLO140-L1-KB-01`: keyboard reaches CTA/disclosure; disclosure activates without a pointer; focus and validation associations remain visible.
- `CLO140-L1-A11Y-01`: accessible names, required/invalid states, and error associations are present.
- `CLO140-L1-MOTION-01`: Original 01 sweep, arrow transition, eight-pixel glint, and reduced-motion behavior retain their contracts.
- `CLO140-L1-FORCED-01`: forced-colors mode retains usable controls and interaction affordances.
- `CLO140-L1-TOUCH-01`: the implementation does not depend on hover for basic activation; a touch-context follow-up remains a later matrix extension.
- `CLO140-L1-REENTRY-01`: pointer entry/exit remains a browser-behavior and human-perception check; no screenshot assertion is introduced.
- `CLO140-L1-EVENT-01`: synthetic loading, empty, populated, delayed, and failure states remain distinct and readable.
- `CLO140-L1-FORM-01`: synthetic invalid form behavior is covered; no valid MailerLite request is made.
- `CLO140-L1-AXE-01`: no unreviewed serious or critical axe violations are reported on the local homepage. The footer is excluded because its social icon accessible-name remediation remains explicitly owned by CLO-174; the exclusion is recorded rather than treated as a pass.

## Boundaries

The test harness passes only loopback WordPress and empty non-production provider variables to the preview process. It blocks external browser requests and never clicks Partiful or submits valid signup data. Browser interception is a client-side safety net, not proof of server-side provider isolation. Valid-submit browser coverage requires a separately approved server-side stub or denied outbound egress.

Fully automated evidence includes DOM behavior, keyboard/disclosure/focus, accessible semantics, responsive overflow, media branches, synthetic event states, exact optical CSS contracts, and axe severity. Partial or human evidence remains required for perceived motion, animated-canvas contrast, native zoom, VoiceOver announcements, physical devices, comprehensive browser coverage, provider delivery, and final Founder/Design acceptance.

## Out of scope

No CI/CD, Vercel preview, production smoke, dependency upgrades beyond this foundation, Cypress migration, broad screenshot comparison, global cloud redesign, copy change, CLO-174 closure, or release authority is included.
