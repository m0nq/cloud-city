# CLO-171 Loop 2 — Relationship experience SDD v0.4

Date: 2026-11-28
Accountable issue: [CLO-171](https://linear.app/cloud-city-fest/issue/CLO-171/marketing-reconcile-governed-digital-portfolio-and-necessary-audience)
Related accessibility owner: [CLO-174](https://linear.app/cloud-city-fest/issue/CLO-174/website-restore-signup-error-accessibility-and-footer-social-link)
Status: Founder-authorized final bounded corrective increment; contextual acceptance remains pending

## Authority and provenance

This document preserves unaffected requirements in [Loop 2 SDD v0.3](./CLO-171-loop2-sdd.v0.3.md) and amends only the final responsive ornament, relationship-specific contrast investigation, and preview-verification requirements. It is not a new creative exploration, marketing-strategy change, or accepted-master revision.

Accepted creative direction remains A2 and Original 01.

- Repository: `m0nq/cloud-city`
- Feature base: `24b6dc34e331b3873b9c877cfe11fdc50a8a9d75`
- Last reviewed candidate: `d40881e3e9b239924deaea32120f6f04ee8aba86`
- Reconciled pre-increment HEAD: `b7a84265c11c45912fa0f0cd017e16fbb5028957`
- Branch: `mw/CLO-171-relationship-experience`
- Worktree: `/Users/archimedes/Projects/cloud-city/mw-CLO-171-relationship-experience`
- Runtime target: Node `24.14.1`, Corepack `0.34.6`, pnpm `11.9.0`

The native bare-repository registry recognizes the candidate worktree at the expected sibling path. The pre-increment HEAD differed from the last reviewed SHA because the earlier bounded correction had already been committed; the remaining tracked edits were preserved and reconciled before this increment. Git configuration repair remains separately governed.

Authoritative references: [CLO-171](https://linear.app/cloud-city-fest/issue/CLO-171/marketing-reconcile-governed-digital-portfolio-and-necessary-audience), [CLO-174](https://linear.app/cloud-city-fest/issue/CLO-174/website-restore-signup-error-accessibility-and-footer-social-link), [approved review folder](https://drive.google.com/drive/folders/1Xq_Di2_2NJdnNvWdKtWUHyGzwmKi1uR1), [Founder-accepted creative v0.3](https://drive.google.com/file/d/1kdm0_n0R4JYGUIIANkZP6rUOGEylTEO5/view), [Design Context Reference v1.0](https://docs.google.com/document/d/1fGEBKzUrBFkFwwFNXEcw0QY_kuEyRIUqg01FLU52oeA/edit), and [Design Evaluation Guide v0.1 §6.1](https://docs.google.com/document/d/17sVNxhuKAgIPrSdvGuDzvkFNgVLvmOv5nhWPSi6qxJc/edit).

## User outcome and integration baseline

A visitor understands how to stay connected with future Cloud City gatherings, sees Partiful as the primary relationship action, and can intentionally disclose the existing email signup as a secondary path without implicit cross-enrollment.

The homepage remains Banner → `SignupSection` → Mission → Events → Sustainability. `SignupSection` owns `#sign-up`; `SignupRelationship` owns the open A2 composition; `CallToActionForm` remains the existing Formik/provider-backed form; `newsletter-signup-provider.ts` remains the MailerLite boundary; and `EventsList` retains distinct loading, failure, populated, and empty branches.

The smallest maintainable integration is the existing CSS/SVG refinement plus targeted regression tests. No new abstraction, provider, tracking event, dependency, Cypress infrastructure, or production integration is introduced.

## Amendment 1 — responsive architectural ornament

At every supported breakpoint, the rendered ornament is at least as wide as the primary Partiful CTA and no wider than the relationship content container. The mobile ornament container is capped at the CTA width (`21.25rem`); the desktop ornament is capped at `35rem`, while the desktop Partiful CTA is capped at `27.5rem`.

The central peak keeps its accepted `viewBox="112 0 76 42"`, angles, line weights, and geometry. Two flexible SVG line segments extend the outer horizontal linework to the responsive container. The central peak is not stretched to satisfy the width contract. The same relationship holds when the email disclosure is closed or open, and no horizontal overflow is introduced.

The relationship container and touched responsive sizes use equivalent `rem` values where they express scalable layout. Pixel values remain only where exact optical or hairline precision is intentional.

## Amendment 2 — animated-background contrast

The original animated cloud system remains unchanged. No relationship veil, attenuation layer, particle-color change, opacity change, or global background redesign is part of this increment.

Source evidence identifies the particle system as a transparent `@tsparticles` layer using cyan, violet, and silver source colors with animated opacity, blur, and movement. Theoretical compositing demonstrates a credible adverse-state risk: bright cyan/silver regions can reduce text contrast, but calculations are not rendered conformance evidence.

The receiving browser inspection measured the static relationship surface over body `rgb(31, 27, 33)` as follows:

| Element/state                             | Observed computed-color ratio | Classification                           |
| ----------------------------------------- | ----------------------------: | ---------------------------------------- |
| `Join Us!` pink heading / body            |                      `6.48:1` | actual static computed-style measurement |
| supporting copy / body                    |                     `16.98:1` | actual static computed-style measurement |
| email disclosure and focus outline / body |                     `11.39:1` | actual static computed-style measurement |
| Partiful text / resting lavender surface  |                      `5.56:1` | actual static computed-style measurement |

The rebuilt loopback preview exposed one rendered particle canvas, but the authorized browser inspection surface represented it as a DOM proxy without `getContext()` or pixel readback. Animated bright, silver, overlapping, and adverse frames were therefore not measured. Their contrast is **Unknown**, not pass or fail. The static measurements also do not prove contrast during motion, native zoom, or assistive-technology presentation.

If a future isolated runtime exposes the real particle layer and confirms a consequential failure, return the measured evidence to Design and Founder. Any correction must be the smallest relationship-local treatment that preserves the original cloud system, open A2 composition, and exact Original 01 contract. Do not introduce an enclosed card or globally redesign the particle system.

## Unchanged creative, signup, and accessibility invariants

Retain exactly:

1. `Join Us!`
2. `Discover what's next for Cloud City.`
3. primary `Follow us on Partiful` to `https://partiful.com/u/DP5LUHhnO6h071bspIY6`
4. secondary native disclosure `Prefer email updates?`

Original 01 remains exact in the primary action: solid Deep Lavender `#8888DD`; accepted four-color 112-degree gradient; `.57` peak opacity; 520 ms spectral passage; directional arrow `translate(3px, -3px)` with its accepted 260 ms cubic-bezier transition; white 8×8 four-point glint; exact `animation: glint .19s .37s ease-out both;`; visible focus; touch activation; reduced-motion suppression; forced-colors fallback; and decorative SVGs hidden from assistive technology.

Preserve existing signup accessibility and duplicate-submission protection. Valid values call `subscribeMember` once only after local validation; invalid values and the honeypot remain local-only; pending, provider-failure, confirmation, and analytics boundaries remain unchanged. CLO-174 retains ownership of its signup and footer remediation and is not marked complete.

## Amendment 3 — engineering and preview verification

Keep CSS contract assertions scoped to intended selectors. Do not add a CSS parser, animation framework, testing dependency, permanent preview abstraction, or repository-wide browser infrastructure.

Reuse the existing Jest provider mocks and the verified disposable loopback WordPress fixture. A CSP proxy or browser interception is not proof of server-side provider isolation. Do not perform valid provider submission, external account action, Partiful authentication/following, production WordPress access, or real analytics transmission. Do not copy `.env*` files or invoke bootstrap helpers that introduce credentials.

Verified temporary fixture files:

- `/private/tmp/clo171-wordpress-fixture.js`
- `/private/tmp/clo171-preview-csp-proxy.js`

Safe local preview procedure, only after checking that the exact candidate build is being served:

```sh
export PATH=/Users/archimedes/.nvm/versions/node/v24.14.1/bin:$PATH
export COREPACK_HOME=/Users/archimedes/.cache/node/corepack
export NEXT_TELEMETRY_DISABLED=1

# Terminal 1: synthetic event responses only
CLO171_WP_STATE=empty node /private/tmp/clo171-wordpress-fixture.js 4318

# Terminal 2: candidate build; loopback WordPress only
cd /Users/archimedes/Projects/cloud-city/mw-CLO-171-relationship-experience
WORDPRESS_API_URL=http://127.0.0.1:4318/graphql \
CC_API_KEY= GA4_MEASUREMENT_ID= \
corepack pnpm exec next start --hostname 127.0.0.1 --port 3400

# Terminal 3: temporary local CSP boundary; not server-side egress isolation
node /private/tmp/clo171-preview-csp-proxy.js 3500 3400
```

Safe browser URL: `http://127.0.0.1:3500/`. The fixture supports synthetic empty, populated, delayed, and failed event responses. Stop only positively identified assignment processes by exact command/PID and verify ports `4318`, `3400`, and `3500` are released. Do not stop unrelated development processes.

## Acceptance IDs and TDD

Existing v0.2/v0.3 acceptance IDs remain active. This amendment adds:

- `CLO171-V04-RESP-01`: at 1440×900, an intermediate desktop width, 390×844, and 320×568, the ornament is no smaller than the primary CTA, no wider than the relationship container, preserves the central peak, and remains stable through disclosure open/close.
- `CLO171-V04-CON-01`: relationship contrast evidence distinguishes theoretical calculation, static rendered/computed measurement, animated rendered measurement, subjective observation, and Unknowns.
- `CLO171-V04-CON-02`: any future localized contrast correction preserves the original cloud system, open A2, Original 01, wrapping, keyboard focus, reduced motion, forced colors, and layout stability.
- `CLO171-V04-REG-01`: selector ownership, exact optical values, signup boundaries, duplicate-submission guard, and event-state behavior remain covered.

TDD sequence:

1. Red: add geometry-structure and selector-ownership assertions.
2. Green: apply the smallest SVG/CSS line-extension correction.
3. Refactor only for a demonstrated duplication or maintainability issue.
4. Run focused tests, then lint, typecheck, full Jest, and exact Turbopack build under the pinned runtime.
5. Use deterministic browser inspection where supported; do not repeat screenshot-heavy collection.

Required gates:

```sh
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm test:runInBand
corepack pnpm build
```

Browser checks cover resting/hover/active/focus, rapid entry/exit, keyboard, touch/no-hover, reduced motion, forced colors, responsive wrapping, disclosure open/close, and synthetic empty/loading/populated/failure event states. Native zoom, focused macOS VoiceOver, other browsers, physical devices, and real provider delivery remain human or later implementation QA unless independently completed and recorded.

Runtime evidence for the responsive contract: at 1440×900 the ornament measured `560px` wide against a `440px` Partiful CTA, with a `142px` central peak and no horizontal overflow; at 390×844 it measured `310px` against a `310px` CTA; at 320×568 it measured `240px` against a `240px` CTA. The 390×844 and 320×568 checks retained a `76px` central peak and remained overflow-free through disclosure open and close. The inspected browser reported no console errors.

## Human QA, stop conditions, and handoff

Founder QA should inspect the safe loopback URL at 1440×900, an intermediate width, 390×844, and 320×568; verify ornament-to-CTA proportion, original atmosphere, optical motion, rapid re-entry, keyboard focus, disclosure behavior, native zoom, and focused VoiceOver. Do not follow Partiful or submit valid signup data. Safe manual form actions are disclosure open/close, keyboard traversal, synthetic invalid values, and confirmation that invalid submission stays local. Provider pending/failure/confirmation and duplicate-valid behavior remain automated evidence unless a disposable server stub or denied outbound egress is separately authorized.

Stop if provenance, branch, worktree, base/previous HEAD, isolation, accepted creative invariants, or full gates drift; if rendered contrast becomes a consequential unresolved failure; or if a correction would require a card, cloud-system change, provider mutation, credential access, dependency/lockfile/CI change, Git or shell configuration change, push, merge, deploy, or production action.

Return the exact new local SHA, scoped diff, acceptance-ID evidence, contrast classifications, gate results, preview start/stop procedure, remaining Unknowns, CLO-174 traceability, and self-review disposition. Contextual acceptance, integration to main, release, and production authority remain with independent CC / Web, CC / Design, Marketing, and Founder review.
