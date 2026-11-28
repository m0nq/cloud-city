# CLO-171 Loop 2 — Relationship experience SDD v0.4

Date: 2026-11-28
Accountable issue: [CLO-171](https://linear.app/cloud-city-fest/issue/CLO-171/marketing-reconcile-governed-digital-portfolio-and-necessary-audience)
Related accessibility owner: [CLO-174](https://linear.app/cloud-city-fest/issue/CLO-174/website-restore-signup-error-accessibility-and-footer-social-link)
Status: Founder-authorized final bounded corrective increment; contextual acceptance remains pending

## Authority and amendment status

This document preserves all unaffected requirements in [Loop 2 SDD v0.3](./CLO-171-loop2-sdd.v0.3.md) and amends only the responsive ornament, animated-background contrast, and preview-verification requirements below. It is an integration refinement, not a new creative exploration, marketing-strategy change, alternate composition, or accepted-master revision.

Accepted creative direction remains A2 and Original 01. No navbar, hero, surrounding-section, copy, hierarchy, Partiful destination, email-provider, footer, or CLO-174 ownership change is authorized by this amendment.

Authoritative sources:

- [CLO-171](https://linear.app/cloud-city-fest/issue/CLO-171/marketing-reconcile-governed-digital-portfolio-and-necessary-audience)
- [CLO-174](https://linear.app/cloud-city-fest/issue/CLO-174/website-restore-signup-error-accessibility-and-footer-social-link)
- [approved review folder](https://drive.google.com/drive/folders/1Xq_Di2_2NJdnNvWdKtWUHyGzwmKi1uR1)
- [Founder-accepted creative v0.3](https://drive.google.com/file/d/1kdm0_n0R4JYGUIIANkZP6rUOGEylTEO5/view)
- [Design Context Reference v1.0](https://docs.google.com/document/d/1fGEBKzUrBFkFwwFNXEcw0QY_kuEyRIUqg01FLU52oeA/edit)
- [Design Evaluation Guide v0.1, including §6.1](https://docs.google.com/document/d/17sVNxhuKAgIPrSdvGuDzvkFNgVLvmOv5nhWPSi6qxJc/edit)

## Provenance and execution boundary

- Repository: `m0nq/cloud-city`
- Feature base: `24b6dc34e331b3873b9c877cfe11fdc50a8a9d75`
- Expected remote main: `4bced56a720f07edd4416a4cd396cac4c873a12f`
- Previous candidate: `d40881e3e9b239924deaea32120f6f04ee8aba86`
- Branch: `mw/CLO-171-relationship-experience`
- Worktree: `/Users/archimedes/Projects/cloud-city/mw-CLO-171-relationship-experience`
- Runtime: Node `24.14.1`, Corepack `0.34.6`, pnpm `11.9.0`
- Install policy: reuse existing `node_modules`; no install is required when present; if separately authorized, use frozen-lockfile installation only

Only the existing feature worktree may change. Main, the governance worktree, and unrelated sibling worktrees remain outside scope. Do not amend or rewrite prior commits. Git configuration repair remains separately governed; do not change `core.bare`, worktree registration, shell configuration, or bootstrap helpers.

## User outcome and unchanged implementation baseline

A visitor understands how to stay connected with future Cloud City gatherings, sees Partiful as the primary relationship action, and can intentionally disclose the existing email signup as a secondary path without implicit cross-enrollment.

The homepage remains Banner → `SignupSection` → Mission → Events → Sustainability. `SignupSection` owns `#sign-up`; `SignupRelationship` owns the open A2 composition; `CallToActionForm` remains the existing Formik/provider-backed form; `newsletter-signup-provider.ts` remains the MailerLite boundary; and `EventsList` retains distinct loading, failure, populated, and empty branches.

## Amendment 1 — responsive architectural ornament

At every supported breakpoint, the rendered ornament must be at least as wide as the primary Partiful CTA and no wider than the relationship content container. The existing centered peak geometry, angles, delicate linework, and accepted mobile composition remain unchanged. The CSS width contract uses the available content width up to the existing desktop cap rather than leaving the ornament at a fixed narrow mobile width. The responsive scaling is uniform, preserving the SVG viewBox proportions rather than distorting the peak.

The open and closed email states must preserve stable ornament/CTA proportions and must not create horizontal overflow. Use the smallest CSS/SVG adjustment consistent with the existing CSS-module and inline-SVG conventions.

## Amendment 2 — animated-background contrast

The actual preview uses the existing tsparticles layer with source colors `#98DDFC`, `#5b17ef`, and `#c5c0c3`, animated opacity, blur, and transparent layering over body `#1f1b21`. Browser inspection visibly showed bright cyan, silver, and purple regions behind the relationship section and expanded form.

Evidence classification:

- Theoretical calculation: at a representative particle opacity of `.7`, direct composite backgrounds produced bounded contrast as low as approximately `2.74:1` for white text over cyan and `3.20:1` over silver; cyan disclosure text and pink heading text were lower. These calculations are not universal rendered conformance results.
- Actual rendered observation: the loopback preview visibly rendered bright cyan/silver/purple particle regions beneath the relationship copy and form. The browser extension exposes the canvas as an opaque DOM object without raw pixel readback, so exact per-pixel screenshot measurement is an Unknown in this environment.
- Subjective observation: the bright particle field competes with the relationship copy and reduces the intended calm reading of the A2 section.

The smallest localized correction is a soft, edge-fading atmospheric veil on the existing relationship section. It has no border, radius, enclosure, or new card surface; it does not redesign the particle system or alter Original 01. The center attenuation is sufficient to restore a dark reading under representative bright particle states while preserving visible peripheral atmosphere. Forced colors use `Canvas` for the veil fallback.

If future rendered pixel measurement demonstrates a WCAG 2.2 AA failure after this veil, stop and return the measured evidence to Design/Founder before increasing attenuation or making a consequential creative change. Evaluate heading, supporting copy, disclosure, focus indicators, and expanded-form text separately; inputs retain their existing solid field treatment.

## Unchanged creative, signup, and accessibility invariants

Retain exactly:

1. `Join Us!`
2. `Discover what's next for Cloud City.`
3. primary `Follow on Partiful` to `https://partiful.com/u/DP5LUHhnO6h071bspIY6`
4. secondary native disclosure `Prefer email updates?`

Original 01 remains exact in the primary action: solid Deep Lavender `#8888DD`; accepted four-color 112-degree gradient and `.57` peak opacity; 520 ms spectral passage; directional arrow `translate(3px, -3px)` with the accepted 260 ms cubic-bezier transition; white 8×8 four-point glint; exact `animation: glint .19s .37s ease-out both;`; visible focus; touch activation; reduced-motion suppression; forced-colors fallback; and decorative SVGs hidden from assistive technology.

Preserve existing signup accessibility and duplicate-submission protection. Valid values call `subscribeMember` once only after local validation; invalid values and the honeypot remain local-only; pending, provider-failure, confirmation, and analytics boundaries remain unchanged. CLO-174 remains separately owned and is not marked complete.

## Amendment 3 — engineering and preview verification

Keep CSS contract assertions scoped to their intended selectors where practical. Do not add a CSS parser, animation framework, testing dependency, permanent preview abstraction, or repository-wide browser infrastructure.

Reuse the existing Jest provider mocks and disposable loopback WordPress fixture. Browser interception or the CSP proxy alone is not server-side provider isolation. Do not perform valid provider submission, external account action, Partiful authentication/following, production WordPress access, or real analytics transmission. Do not copy `.env*` files or invoke bootstrap helpers that introduce credentials.

Preview procedure:

```sh
export PATH=/Users/archimedes/.nvm/versions/node/v24.14.1/bin:$PATH
export COREPACK_HOME=/Users/archimedes/.cache/node/corepack
export NEXT_TELEMETRY_DISABLED=1

# Terminal 1: synthetic events only
CLO171_WP_STATE=empty node /private/tmp/clo171-wordpress-fixture.js 4318

# Terminal 2: existing candidate build, loopback WordPress only
cd /Users/archimedes/Projects/cloud-city/mw-CLO-171-relationship-experience
WORDPRESS_API_URL=http://127.0.0.1:4318/graphql \
CC_API_KEY= GA4_MEASUREMENT_ID= \
corepack pnpm exec next start --hostname 127.0.0.1 --port 3400

# Terminal 3: temporary CSP boundary; blocks external script execution
node /private/tmp/clo171-preview-csp-proxy.js 3500 3400
```

Safe browser URL: `http://127.0.0.1:3500/`. The parameterized fixture supports `?state=empty`, `populated`, `delayed`, and `failed` through a separate loopback preview. Stop only positively identified assignment processes by their exact command/PID; verify ports 4318, 3400, and 3500 are released afterward. Do not stop unrelated development processes.

## Acceptance IDs and validation

Existing v0.2/v0.3 acceptance IDs remain active. This amendment adds:

- `CLO171-V04-RESP-01`: at 1440×900, intermediate desktop, 390×844, and 320×568, ornament width is no smaller than the primary CTA, no wider than its content container, and remains stable when email disclosure opens or closes.
- `CLO171-V04-CON-01`: rendered bright particle states are investigated separately for heading, supporting copy, disclosure, focus, and expanded form; actual measurements, calculations, observations, and Unknowns are distinguished.
- `CLO171-V04-CON-02`: any localized contrast treatment preserves open A2, visible atmosphere, Original 01, wrapping, keyboard focus, reduced motion, forced colors, and layout stability.
- `CLO171-V04-REG-01`: existing selector ownership, exact optical values, signup boundaries, duplicate-submission guard, and event-state behavior remain covered.

TDD sequence:

1. Red: add geometry-width and localized-veil contract assertions.
2. Green: apply the smallest CSS-only responsive/contrast correction.
3. Refactor only for a demonstrated duplication or maintainability issue.
4. Run focused tests, then lint, typecheck, full Jest, and exact Turbopack build under the pinned runtime.
5. Use deterministic browser inspection where supported; do not create another extensive screenshot package.

Required gates:

```sh
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm test:runInBand
corepack pnpm build
```

Browser checks must cover resting, hover, active, focus, rapid entry/exit, keyboard, touch/no-hover, reduced motion, forced colors, responsive wrapping, disclosure open/close, and synthetic empty/loading/populated/failure event states. Native zoom, focused macOS VoiceOver, other browsers, physical devices, and real provider delivery remain human or later-implementation QA unless independently completed and recorded.

## Human QA handoff and stop conditions

Founder QA should open the safe loopback URL at 1440×900, an intermediate width, 390×844, and 320×568; inspect ornament-to-CTA proportion, atmospheric contrast, optical motion, rapid re-entry, keyboard focus, disclosure behavior, native zoom, and VoiceOver reading/order. Do not click through to Partiful or submit valid signup data. Safe manual form checks are disclosure open/close, keyboard traversal, synthetic invalid values, and confirmation that invalid submission remains local. Provider pending/failure/confirmation and duplicate-valid behavior remain automated evidence unless a disposable server stub or denied egress is separately authorized.

Stop if provenance, branch, worktree, parent/previous HEAD, isolation, accepted creative invariants, or full gates drift; if exact rendered contrast remains consequentially unresolved; or if a correction would require a card, particle redesign, provider mutation, credential access, dependency change, Git/shell configuration change, push, merge, deploy, or production action.

Return the new local candidate, exact base/previous/new SHA, scoped diff, acceptance-ID evidence, contrast findings and classifications, test results, preview start/stop procedure, remaining Unknowns, CLO-174 traceability, and self-review disposition. Contextual acceptance, integration to main, release, and production authority remain with independent CC / Web, CC / Design, Marketing, and Founder review.
