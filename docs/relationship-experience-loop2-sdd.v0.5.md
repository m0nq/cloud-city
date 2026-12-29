# Relationship experience Loop 2 SDD v0.5 — Foreground contrast correction

Status: Founder-authorized bounded corrective increment; contextual acceptance remains pending.

This amendment preserves [SDD v0.4](./relationship-experience-loop2-sdd.v0.4.md) and the accepted A2 / Original 01 direction. It scopes one relationship-local foreground treatment for the consequential animated-background readability risk.

## Outcome and boundaries

Visitors can read the relationship heading, supporting copy, secondary email disclosure, expanded form content, labels, validation errors, and meaningful feedback while the original animated cloud system is moving behind the section.

The feature remains in the existing signup-section position with the Partiful-first hierarchy, current supporting copy, native email disclosure, existing provider boundary, duplicate-submission protection, and distinct event states. Marketing copy remains unchanged unless an exact Founder-approved Marketing decision is supplied during this increment.

Out of scope: relationship veils, cloud attenuation or cloud-system changes, global text shadows, dynamic foreground adaptation, Original 01 changes, generalized accessibility remediation, valid provider delivery, CI/CD work, dependency changes, and production actions.

## Controlling creative treatment

The leading treatment is a compact, symmetrical glyph-local halo using `#181820` as the protection color. The initial implementation candidate is a localized `text-shadow` with the smallest effective opacity, blur, and spread established by rendered evidence.

Apply protection only to affected relationship text and meaningful feedback:

- `Join Us!` and supporting copy;
- the email disclosure summary;
- expanded-form paragraphs, labels, validation errors, and feedback messages.

Do not apply the halo to the Partiful CTA, arrow, glint, or other controls whose existing surfaces establish sufficient contrast. Preserve brand foreground colors, typography, spacing, wrapping, ornament geometry, hierarchy, and the exact Original 01 contract.

If a glyph-local halo cannot reliably satisfy contrast without harming typography, stop and return the smallest element-local fallback to Design and the Founder. A stable expanded-form reading surface is conditional and requires separate approval.

## Evidence method

Before relying on prior probe numbers, record:

- computed font size, weight, line height, foreground color, and relevant WCAG text-size classification;
- canvas CSS and intrinsic dimensions, device-pixel ratio, coordinate mapping, scaling, opacity, filter, transforms, and ancestor compositing;
- effective adjacent background after alpha compositing over the actual body surface;
- CSS-only ratios, rendered canvas-underlay samples, and screenshot/pixel observations as separate evidence classes.

Use WCAG 2.2 AA thresholds: 4.5:1 for normal text, 3:1 for qualifying large text, and 3:1 for applicable non-text controls and focus indicators. G18 and G145 are applicable techniques, not automatic conformance proof.

Establish a failing adverse baseline using the prior cloud states. Test the corrected candidate across representative real animated frames and controlled adverse test-side backgrounds or conservative luminance bounds where feasible. Five passing samples are not exhaustive animation conformance.

Verify collapsed, expanded, and synthetic-invalid states at desktop and mobile widths, including heading, supporting copy, disclosure, form paragraphs, labels, validation errors, feedback, focus, wrapping, ornament bounds, and layout stability. Verify Original 01 resting, hover, active, sweep, reduced-motion, forced-colors, touch/no-hover, rapid entry/exit, and focus safeguards remain unchanged.

## Acceptance IDs

All v0.2–v0.4 IDs remain active. This amendment adds:

- `RELATIONSHIP-V05-CON-01`: the probe validates font metrics, canvas mapping, scaling, opacity, filter, compositing, and effective adjacent backgrounds before reporting contrast.
- `RELATIONSHIP-V05-CON-02`: an adverse baseline demonstrates the prior animated-background readability risk using actual rendered evidence.
- `RELATIONSHIP-V05-CON-03`: the localized halo improves affected text to the applicable threshold across representative animated and controlled adverse states without changing the cloud system or Original 01.
- `RELATIONSHIP-V05-CON-04`: the halo is absent from already-sufficient controls and is disabled or ineffective in forced-colors behavior without relying on text shadows.
- `RELATIONSHIP-V05-REG-01`: collapsed, expanded, invalid, feedback, responsive, and existing provider-boundary behavior remain covered.

## TDD and gates

1. Red: add focused selector-ownership and treatment-contract assertions while retaining all Original 01 assertions.
2. Green: add the smallest scoped CSS halo and any necessary styling hook for feedback messages.
3. Refactor only if the scoped selectors or test evidence demonstrate duplication or maintainability cost.
4. Run focused Jest, lint, pinned typecheck, full Jest, exact Turbopack build, and production-mode browser checks.
5. Compare baseline and corrected rendered evidence; do not claim exhaustive contrast conformance.

Required engineering commands under Node 24.14.1, Corepack, and pnpm 11.9.0:

```sh
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm test:runInBand
corepack pnpm build
```

Use the independently reviewed browser-testing-foundation production-mode foundation without modifying its worktree or branch. Keep provider delivery synthetic and loopback-isolated.

## Ownership and review

relationship-experience owns this relationship-specific correction. signup-footer-accessibility-remediation retains signup and footer accessibility ownership; inherited footer axe findings remain separately traceable. browser-testing-foundation remains the reusable browser foundation and is not reopened.

The candidate returns for independent CC / Web verification, CC / Design and Founder contrast/contextual acceptance, Marketing copy confirmation, and later authorized integration. Implementation completion is not acceptance, merge, release, or production authority.

## Stop conditions

Stop on branch/worktree drift, cloud-system or Original 01 changes, failed consequential contrast requirements, typography or layout degradation, unsafe provider/network behavior, missing required gates, new dependencies, lockfile/config/Git changes, or any need to merge, push, deploy, access credentials, or submit live data.
