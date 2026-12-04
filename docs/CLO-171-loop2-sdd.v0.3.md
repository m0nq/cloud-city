# CLO-171 Loop 2 — Relationship experience SDD v0.3

Date: 2026-11-27
Accountable issue: [CLO-171](https://linear.app/cloud-city-fest/issue/CLO-171/marketing-reconcile-governed-digital-portfolio-and-necessary-audience)
Related accessibility owner: [CLO-174](https://linear.app/cloud-city-fest/issue/CLO-174/website-restore-signup-error-accessibility-and-footer-social-link)
Status: Founder-authorized bounded corrective increment; contextual acceptance remains pending

## Authority and amendment status

This document supersedes the execution wording of [CLO-171 Loop 2 SDD v0.2](./CLO-171-loop2-sdd.v0.2.md) only where this amendment is explicit. All v0.2 contracts, acceptance IDs, provider boundaries, accessibility safeguards, TDD sequence, isolation rules and release exclusions remain normative.

The accepted creative direction is unchanged: A2 and Original 01. This is an integration refinement, not a new creative exploration, alternate composition, or accepted-master revision.

Authoritative sources:

- [CLO-171](https://linear.app/cloud-city-fest/issue/CLO-171/marketing-reconcile-governed-digital-portfolio-and-necessary-audience)
- [CLO-174](https://linear.app/cloud-city-fest/issue/CLO-174/website-restore-signup-error-accessibility-and-footer-social-link)
- [approved review folder](https://drive.google.com/drive/folders/1Xq_Di2_2NJdnNvWdKtWUHyGzwmKi1uR1)
- [Founder-accepted creative v0.3](https://drive.google.com/file/d/1kdm0_n0R4JYGUIIANkZP6rUOGEylTEO5/view)
- [historical contextual evaluation v0.3](https://drive.google.com/file/d/1OLXutI34CWyFcGqvOJ3Y6kT_djIOXPzJ/view)
- [Design Context Reference v1.0](https://docs.google.com/document/d/1fGEBKzUrBFkFwwFNXEcw0QY_kuEyRIUqg01FLU52oeA/edit)
- [Design Evaluation Guide v0.1, including §6.1](https://docs.google.com/document/d/17sVNxhuKAgIPrSdvGuDzvkFNgVLvmOv5nhWPSi6qxJc/edit)

## Baseline and execution scope

- Repository: `m0nq/cloud-city`
- Expected remote main: `4bced56a720f07edd4416a4cd396cac4c873a12f`
- Local main governance baseline: `24b6dc34e331b3873b9c877cfe11fdc50a8a9d75`
- Feature branch: `mw/CLO-171-relationship-experience`
- Feature worktree: `/Users/archimedes/Projects/cloud-city/mw-CLO-171-relationship-experience`
- Previous candidate: `3f3121a747bef906f0eaccd8ce9c890e4c249e99`
- Runtime: Node `24.14.1`, Corepack `0.34.6`, pnpm `11.9.0`
- Install policy: existing `node_modules`, frozen lockfile only if re-install is separately needed; no dependency or lockfile changes

Only the existing feature worktree may change. Main, the governance worktree and unrelated sibling worktrees remain outside scope. Do not amend or rewrite the previous candidate commit.

## User outcome and existing integration baseline

A visitor understands how to stay connected with future Cloud City gatherings, sees Partiful as the primary relationship action, and can intentionally disclose the existing email signup as a secondary path without implicit cross-enrollment.

The homepage order remains Banner → `SignupSection` → Mission → Events → Sustainability. `SignupSection` owns `#sign-up`; `SignupRelationship` owns the open A2 composition; `CallToActionForm` remains the existing Formik/provider-backed form; `newsletter-signup-provider.ts` remains the MailerLite boundary; `EventsList` remains responsible for loading, failure, populated and empty branches.

The smallest maintainable integration is CSS refinement plus one logging cleanup and targeted tests. No new abstraction, provider, API, tracking event, dependency, Cypress infrastructure or production integration is introduced.

## v0.3 contextual refinement

Retain the existing mobile composition and make only the desktop/tablet presentation more proportionate:

- keep the open section in its existing homepage position and surrounding sections;
- scale the `Join Us!` display treatment proportionately at the existing `md` breakpoint;
- give the existing geometry ornament more horizontal presence without turning the section into a card or changing its linework source;
- widen and rebalance the supporting copy and internal vertical rhythm;
- increase the primary CTA’s comfortable desktop dimensions without changing its hierarchy;
- allow the expanded email disclosure to use an independent, comfortable desktop width while retaining the existing mobile width;
- use the existing font families, breakpoint vocabulary, responsive flow and CSS-module ownership.

No navbar change, hero displacement, new audience-facing copy, enclosed gradient card, filled secondary CTA, or layout restructuring is permitted.

## Non-negotiable creative and accessibility invariants

The relationship surface retains:

1. `Join Us!`
2. `Discover what's next for Cloud City.`
3. primary `Follow us on Partiful` to `https://partiful.com/u/DP5LUHhnO6h071bspIY6`
4. secondary native disclosure `Prefer email updates?`

Original 01 remains exact in the primary action:

- resting surface and border `#8888DD`;
- four-color 112-degree optical gradient with stops `transparent 19%`, `#98DDFC 37%`, `#8888DD 46%`, `#DE78ED 54%`, `#FFBBB6 62%`, `transparent 79%`;
- absolute clipped sweep with `520ms` passage and peak opacity `.57` at 25% and 65%;
- directional arrow displacement `translate(3px, -3px)` and `260ms cubic-bezier(.2, .75, .25, 1)` transition;
- white 8×8 four-point SVG glint at `top: -5px; right: -6px`;
- exact `animation: glint .19s .37s ease-out both;` declaration;
- visible keyboard focus, touch activation, reduced-motion suppression, forced-colors fallback and decorative SVGs hidden from assistive technology.

The optical interaction is not attenuated or replaced by A1. If revised CTA dimensions materially change its perceived motion, stop for Design/Founder review rather than silently changing these values.

## Authorized engineering corrections

### EventsList diagnostics

Remove only the redundant render-time `console.error` from `EventsList`. Preserve the original catch-block diagnostic, visitor-facing recovery message, and distinct loading/empty/populated/failure branches. The regression test must prove the exercised request failure logs once with the original diagnostic payload.

### CSS contract test

Strengthen the existing CSS contract test proportionately. Assert that the accepted optical declarations belong to the intended selectors (`.partiful`, `.partiful::before`, `.arrow`, `.glint` and the hover descendants), and assert that the new desktop sizing is scoped to the relationship surface. Do not build an animation parser or introduce a second motion implementation.

### Signup and CLO-174 boundary

Preserve the existing v0.2 signup accessibility and duplicate-submission corrections. Valid values still call `subscribeMember` once only after local validation; invalid values and the honeypot remain local-only; pending, provider failure and confirmation semantics remain unchanged; production-only analytics code remains unchanged. CLO-174 remains separately owned and is not marked complete. Footer remediation remains out of scope.

### Preview isolation

Use only a disposable loopback preview and temporary loopback WordPress GraphQL responses for synthetic empty, populated, delayed and failed event states. Browser interception is not evidence of server-side provider isolation. Any valid-submit browser check requires an approved disposable server-side stub or denied outbound egress. No real provider credentials, analytics transmission, WordPress production access, Partiful authentication, following or live signup is allowed.

## Acceptance and tests

The v0.2 acceptance IDs remain active. This increment adds:

- `CLO171-V03-CSS-01`: desktop refinement is confined to the existing relationship section and does not alter the mobile composition;
- `CLO171-V03-CSS-02`: geometry, typography, supporting copy, primary CTA and expanded email form have proportionate desktop dimensions without overlap or horizontal overflow;
- `CLO171-V03-EVT-01`: an exercised `getPosts` rejection renders the failure state and emits the catch-block diagnostic exactly once;
- `CLO171-V03-REG-01`: Original 01 selector ownership and exact motion/safeguard values remain covered by the CSS contract test.

Deterministic TDD sequence:

1. Red: add the exact EventsList single-diagnostic assertion and scoped CSS contract assertions.
2. Green: remove the redundant render diagnostic and add the bounded desktop-only CSS refinement.
3. Refactor only if the focused tests or browser inspection show duplicated declarations or a real maintainability problem.
4. Run focused relationship/event tests, then the full repository gates.
5. Use the working local preview for human visual acceptance; automated DOM/style tests do not prove perceived motion, contrast throughout animation, native zoom or VoiceOver behavior.

Required gates under Node 24.14.1/Corepack/pnpm 11.9.0:

```sh
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm test:runInBand
corepack pnpm build
```

Human QA must cover 1440×900, an intermediate desktop width, 390×844 and 320×568 CSS pixels; resting/hover/active/focus and rapid re-entry; touch/no-hover; reduced motion; forced colors; contrast; wrapping; disclosure close/reopen; synthetic validation; native zoom; focused macOS VoiceOver; and loading/empty/populated/failure event states. Record unavailable browser, device or provider-delivery checks as Unknowns, not passes.

## Safe form-state boundary

Safe manual actions in an isolated preview are opening/closing the disclosure, reading the Partiful destination without following it, focus/keyboard traversal, synthetic invalid values, and checking that invalid submission remains local. Provider pending, provider failure, provider confirmation, duplicate valid activation and analytics behavior remain deterministic automated-test evidence unless a disposable server-side stub or denied egress is independently established.

## Git and shell diagnosis

The repository is a bare control plane with sibling linked worktrees. The candidate branch is registered at the expected path and points to the previous candidate. The shared repository config reports `core.bare=true`, while the candidate’s per-worktree administrative directory has no `config.worktree`; ordinary `git -C <candidate> status` therefore fails with “this operation must be run in a work tree.” The inspected `GIT_CONFIG_*` values are Codex credential transport settings, not worktree selectors. The Zsh helper `branchoff` uses `git worktree add` and `worktreeinit` handles local bootstrap files and pinned package-manager installation, but neither helper repairs the missing per-worktree `core.bare=false`/work-tree configuration.

This increment does not change `core.bare`, worktree registration, Git controls, shell configuration or helper behavior. Candidate cleanliness is verified with the registered per-worktree admin directory plus explicit work-tree path; any Git command in this loop must use that diagnostic form and the result must be reported as a repository-control limitation, not hidden as a normal clean status.

## Stop conditions and return

Stop without further edits if:

- the candidate branch, worktree path, parent/base or previous HEAD differs materially;
- explicit admin-dir/work-tree inspection cannot prove the candidate clean before editing;
- a change would require reading secrets, using live provider credentials, outbound signup/analytics, Partiful authentication/following, production WordPress, dependency changes, or machine/shell configuration;
- a required verification is denied and cannot be replaced by an exact-SHA human handoff;
- the desktop refinement changes the accepted mobile composition or any Original 01 invariant;
- the full gates or contextual browser checks expose a consequential regression.

Return the new local candidate with the exact base, previous HEAD, new HEAD, scoped diff, focused and full gate results, preview isolation commands, contextual QA evidence and limitations, separately traceable CLO-174 evidence, self-review findings, and unresolved blockers. Do not infer merge, push, deployment, release or contextual acceptance authority.
