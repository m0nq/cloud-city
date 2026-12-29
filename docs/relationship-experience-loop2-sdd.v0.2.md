# Relationship experience Loop 2 — Relationship experience SDD v0.2

Date: 2026-11-27
Accountable issue: relationship-experience
Related accessibility owner: signup-footer-accessibility-remediation
Originating workstream: CC / Marketing
Creative owner: CC / Design
Status: approved implementation specification; Loop 2 in progress

## Authority and baseline

This is a consolidated implementation specification derived from the approved
Loop 1 SDD v0.1 and the Founder-approved controlling amendments. It preserves
Founder-accepted creative v0.3, specifically A2 and Original 01. It does not
reopen creative exploration, grant release authority, or establish contextual
acceptance.

Authoritative sources:

- the corresponding external work-item record
- the corresponding external work-item record
- [approved review folder](https://drive.google.com/drive/folders/1Xq_Di2_2NJdnNvWdKtWUHyGzwmKi1uR1)
- [accepted creative v0.3](https://drive.google.com/file/d/1kdm0_n0R4JYGUIIANkZP6rUOGEylTEO5/view)
- [historical contextual evaluation v0.3](https://drive.google.com/file/d/1OLXutI34CWyFcGqvOJ3Y6kT_djIOXPzJ/view)
- [Design Context Reference v1.0](https://docs.google.com/document/d/1fGEBKzUrBFkFwwFNXEcw0QY_kuEyRIUqg01FLU52oeA/edit)
- [Design Evaluation Guide v0.1, including §6.1](https://docs.google.com/document/d/17sVNxhuKAgIPrSdvGuDzvkFNgVLvmOv5nhWPSi6qxJc/edit)

Implementation baseline:

- repository `m0nq/cloud-city`;
- local main governance commit `24b6dc34e331b3873b9c877cfe11fdc50a8a9d75`;
- distinct `origin/main` remains `4bced56a720f07edd4416a4cd396cac4c873a12f`;
- feature branch `mw/relationship-experience`;
- isolated worktree `/Users/archimedes/Projects/cloud-city/mw-relationship-experience`;
- Node `24.14.1`, Corepack `0.34.6`, pnpm `11.9.0`;
- frozen-lockfile install completed without package or lockfile changes.

Pre-change gates under the pinned runtime: lint passed, typecheck passed, all
50 Jest suites and 502 tests passed, and the production build passed. An
unprivileged first Jest run hit sandbox IPC/loopback restrictions; the same
unchanged baseline passed with the required elevated local test permission.

## User outcome and accepted hierarchy

A visitor can understand how to stay connected with future Cloud City
gatherings, follow the existing Cloud City Partiful organization profile if
desired, and find a meaningful email alternative without pressure or implicit
cross-enrollment.

The relationship surface uses the accepted copy and order:

1. `Join Us!`
2. `Discover what's next for Cloud City.`
3. primary `Follow us on Partiful` link to
   `https://partiful.com/u/DP5LUHhnO6h071bspIY6`;
4. secondary native disclosure `Prefer email updates?`.

The events empty state uses:

- `No upcoming events`;
- `Stay connected for future gatherings.`;
- `Follow us on Partiful ↗`;
- `Other ways to stay connected`.

## Existing implementation and boundaries

The homepage order is Banner → `SignupSection` → Mission → Events →
Sustainability. `SignupSection` owns the `#sign-up` position and lazy/preload
behavior. `Content` owns the current privacy and unsubscribe copy.
`CallToActionForm` uses Formik and calls `subscribeMember` only after local
validation. `newsletter-signup-provider.ts` owns the existing MailerLite
provider boundary. `EventsList` already distinguishes loading, failure,
populated and empty branches.

The smallest integration is one relationship composition owned by
`SignupSection`:

- keep one dynamic provider-backed form;
- preload the form near the signup section, but do not render it before the
  disclosure is opened;
- after first opening, keep the form mounted while the native disclosure closes
  so entered values and meaningful feedback survive ordinary close/reopen;
- opening or closing never submits, calls MailerLite, authenticates, follows,
  navigates externally, or emits analytics;
- update only the existing events empty branch;
- do not add a Partiful API, provider migration, tracking event, dependency,
  CI gate, browser-testing package or production integration.

The Partiful action is an ordinary external anchor. Browser preview and tests
must intercept it or use a safe non-navigating harness. No authentication,
follow action, personal-data entry or live audience submission is permitted.

## Complete Original 01 contract

The implementation must preserve the accepted editable source relationship,
not merely an approximate visual summary.

### Markup relationship

The primary action retains an accessible text label and hides optical
decoration from assistive technology:

```html
<a class="partiful" href="https://partiful.com/u/DP5LUHhnO6h071bspIY6">
  <span class="label">Follow us on Partiful</span>
  <span class="optics" aria-hidden="true">
    <svg class="arrow" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 18L18 6M7 6h11v11" />
    </svg>
    <span class="glint">
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d="M10 0L12 8L20 10L12 12L10 20L8 12L0 10L8 8Z" />
      </svg>
    </span>
  </span>
</a>
```

### Resting and optical CSS

The relationship action must retain these exact source values:

```css
.partiful {
  background: #8888DD;
  border-color: #8888DD;
  color: #181820;
  transition: background-color 240ms ease;
  --sweep-time: 520ms;
}

.arrow {
  transition: transform 260ms cubic-bezier(.2,.75,.25,1);
}

.partiful::before {
  inset: -5px;
  width: auto;
  transform: translateX(-110%);
  opacity: 0;
  background: linear-gradient(
    112deg,
    transparent 19%,
    #98DDFC 37%,
    #8888DD 46%,
    #DE78ED 54%,
    #FFBBB6 62%,
    transparent 79%
  );
}

@keyframes glass {
  0% { transform: translateX(-110%); opacity: 0; }
  25% { opacity: .57; }
  65% { opacity: .57; }
  100% { transform: translateX(110%); opacity: 0; }
}

@keyframes glint {
  0% { opacity: 0; transform: scale(.4); }
  45% { opacity: 1; transform: scale(1); }
  100% { opacity: 0; transform: scale(.5); }
}

@media (hover: hover) and (pointer: fine) {
  .partiful:hover::before { animation: glass 520ms ease-out both; }
  .partiful:hover .arrow { transform: translate(3px, -3px); }
  .partiful:hover .glint {
    animation: glint .19s .37s ease-out both;
  }
}
```

The glint is eight by eight pixels, white, four-point geometry, positioned at
`top: -5px; right: -6px`, with the exact declaration:

```css
animation: glint .19s .37s ease-out both;
```

### Accessibility safeguards

The existing accepted safeguards remain part of the contract:

- visible `:focus-visible` outline with sufficient offset;
- `touch-action: manipulation` for the action and disclosure;
- `@media (prefers-reduced-motion: reduce)` disables animation and arrow
  transition while retaining the action and focus state;
- `@media (forced-colors: active)` removes decorative optics and uses
  `Canvas`, `LinkText` and `Highlight`-appropriate visible states;
- no hover-only meaning or interaction;
- decorative SVGs remain `aria-hidden`.

Do not attenuate the optical interaction, substitute A1, or introduce a new
composition without consequential evidence and Founder review.

## Signup behavior and signup-footer-accessibility-remediation traceability

### Existing behavior to preserve

- valid values reach the existing `subscribeMember` action only once;
- invalid first name, last name, email or honeypot values remain local-only;
- provider success retains the existing confirmation meaning;
- provider failure retains the existing error meaning;
- production-only `gtag('event', 'form_submission', ...)` behavior remains
  unchanged;
- provider delivery remains out of scope and is not tested against a live
  service.

### Authorized bounded signup-footer-accessibility-remediation remediation

Within this candidate only, repair the signup form's source-level semantics:

- forward `required`, `aria-required`, `aria-invalid` and
  `aria-describedby` to the native input;
- give each field error a stable ID matching the input's `aria-describedby`;
- use appropriate form-level status/alert semantics for provider failure and
  confirmation;
- make pending state visible and prevent repeated pointer/keyboard submission;
- preserve labels, existing visual language, provider boundary and analytics
  behavior.

Footer social-link remediation remains outside this envelope. signup-footer-accessibility-remediation must not
be marked complete by this work; its criteria and evidence remain separately
traceable.

### Pending, duplicate and feedback contract

- Pending begins after validation passes and submission starts; disclosure
  toggling and field changes do not begin pending.
- The submit control becomes unavailable while the request is unresolved and
  exposes understandable pending feedback.
- Repeated pointer and keyboard activation during one unresolved valid
  submission produces no concurrent duplicate provider calls.
- Invalid values never reach the provider.
- Provider failure returns to an actionable form state with an announced
  meaningful error and no success confirmation.
- Provider success shows the existing confirmation meaning, is announced once,
  and does not submit again.
- Close/reopen of the disclosure preserves entered values and feedback while
  the component remains mounted.

Any duplicate-submission defect must be reproduced by a test before repair.
Shared consumers of `Button` or `ErrorMessage` must be inspected before
changing their contracts.

## Acceptance IDs

### Relationship and creative fidelity

- `RELATIONSHIP-A2-01` Positive: open relationship composition appears at the
  existing signup position with surrounding homepage context intact.
- `RELATIONSHIP-A2-02` Negative: no substitute gradient card, new copy, hero
  displacement, navigation overlap or enclosed architectural treatment.
- `RELATIONSHIP-O01-01` Positive: Deep Lavender resting surface and exact geometry
  are present.
- `RELATIONSHIP-O01-02` Positive: 112-degree sweep, 57% peak opacity, 520 ms sweep,
  3 px right/up arrow movement and 260 ms arrow transition are preserved.
- `RELATIONSHIP-O01-03` Positive: eight-pixel white four-point glint uses the exact
  animation declaration.
- `RELATIONSHIP-O01-04` Edge: rapid reentry/exit settles without stuck animation,
  duplicate listeners or layout shift.
- `RELATIONSHIP-O01-05` Negative/edge: reduced-motion and forced-colors modes retain
  understandable, keyboard-visible controls.

### Hierarchy and signup behavior

- `RELATIONSHIP-REL-01` Positive: one Partiful-first link has the exact destination
  and accessible name.
- `RELATIONSHIP-REL-02` Positive: the email action is a secondary keyboard-operable
  disclosure and reveals one existing provider form only after activation.
- `RELATIONSHIP-REL-03` Negative: opening/closing disclosure does not submit, call
  the provider, emit analytics or navigate externally.
- `RELATIONSHIP-REL-04` Negative: invalid synthetic values do not call the provider.
- `RELATIONSHIP-REL-05` Edge: pending state activates once and repeated pointer or
  keyboard activation cannot create concurrent calls.
- `RELATIONSHIP-REL-06` Positive: field required/invalid/error associations resolve
  to stable IDs on native inputs; this is separately reported as signup-footer-accessibility-remediation
  evidence.
- `RELATIONSHIP-REL-07` Positive: provider failure is announced and actionable.
- `RELATIONSHIP-REL-08` Positive: provider success retains meaningful confirmation.
- `RELATIONSHIP-REL-09` Edge: entered values and feedback survive disclosure
  close/reopen.

### Events and regression

- `RELATIONSHIP-EVT-01` Positive: empty branch uses the accepted four-part message
  and meaningful link names.
- `RELATIONSHIP-EVT-02` Negative: empty content is not shown for loading, populated
  or failed fetch states.
- `RELATIONSHIP-EVT-03` Edge: partial event data retains current fallback behavior.
- `RELATIONSHIP-RSP-01` Positive: no overflow, overlap or material shift at
  1440×900, 390×844 and 320×568 CSS pixels.
- `RELATIONSHIP-REG-01` Regression: existing signup observer/preload behavior remains
  covered, with intentionally approved disclosure changes reflected in tests.
- `RELATIONSHIP-REG-02` Regression: validation, success/error and production analytics
  coverage remains meaningful.
- `RELATIONSHIP-REG-03` Regression: event filtering and state coverage remains green.
- `RELATIONSHIP-REG-04` Regression: lint, typecheck, full Jest and build pass.

## Incremental TDD plan

1. Red: relationship structure, accepted copy, Partiful anchor, native
   disclosure and no pre-activation form. Green: implement the component
   boundary. Refactor only after DOM order and lazy behavior are stable.
2. Red: disclosure close/reopen persistence and no-submit-on-toggle. Green:
   retain the mounted form after first activation.
3. Red: native required/invalid/described-by semantics, stable error IDs,
   provider-error status, confirmation status and pending feedback. Green: make
   the smallest scoped signup-footer-accessibility-remediation repair.
4. Red: repeated pointer/keyboard activation during a deferred provider
   response. Green: add the smallest in-flight guard and disabled state.
5. Red: Original 01 class/style contract and accepted empty-events copy. Green:
   implement the exact CSS and empty branch. Refactor only demonstrated
   duplication.
6. Run focused tests after each slice, then lint, typecheck, full Jest and
   build. Use real browser/human checks for motion, layout, zoom and native
   interaction; DOM tests do not prove those qualities.

## Validation and execution envelope

Use the existing Node 24/Corepack/pnpm toolchain and the existing Jest,
Testing Library and local Next preview. No new tooling or dependency is
allowed. The feature worktree is the only implementation scope; protect main,
the governance commit, and all unrelated sibling worktrees.

Use synthetic form values and mocked `subscribeMember`/analytics in automated
tests. For browser preview, intercept Partiful navigation and prevent provider
requests and analytics side effects. Do not read secrets, use production
credentials, authenticate, follow, submit live audience data or deploy.

Required gates:

```sh
export PATH="/Users/archimedes/.nvm/versions/node/v24.14.1/bin:$PATH"
export COREPACK_HOME="/Users/archimedes/.cache/node/corepack"
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm test:runInBand
corepack pnpm build
```

Safe local preview, after the build gates:

```sh
export PATH="/Users/archimedes/.nvm/versions/node/v24.14.1/bin:$PATH"
export COREPACK_HOME="/Users/archimedes/.cache/node/corepack"
corepack pnpm dev
```

Use the loopback preview only. Human QA must cover resting, hover/active,
keyboard focus, rapid entry/exit, touch, reduced motion, forced colors,
contrast, wrapping, native zoom, disclosure behavior, form validation/pending/
error/confirmation, event loading/empty/populated/failure, and the signed-out
Partiful destination without authentication.

Native zoom and focused screen-reader verification are pre-integration gates.
Broader browser/device coverage may be deferred only with rationale, owner and
milestone. Actual provider delivery is separately authorized work.

## Risks, exclusions and stop conditions

Risks include lazy form layout movement, disclosure focus behavior, the existing
signup-footer-accessibility-remediation defect surface, exact CSS-module fidelity, provider pending/error
behavior and variable event data.

Excluded: footer remediation, Partiful API/authentication, provider migration,
new analytics, dependency upgrades, lockfile edits, CI changes, Playwright or
Cypress activation, production submission, deployment, merge and push.

Stop and return for review if the exact Original 01 contract cannot be kept,
provider or analytics behavior must change, the relationship displaces the
homepage context, duplicate submission cannot be prevented safely, ownership
between relationship-experience and signup-footer-accessibility-remediation becomes unclear, native zoom/screen-reader gates
cannot be performed, or unexpected repository/worktree drift appears.

## Acceptance and handoff

Loop 2 completion returns the candidate—not an accepted release—to:

- CC / Marketing for audience acceptance;
- CC / Design for contextual creative fidelity;
- signup-footer-accessibility-remediation owner for separately traceable accessibility evidence;
- Founder for final acceptance before any integration to main.

Tests, build output, browser observations and screenshots are evidence only.
They do not establish independent review, contextual acceptance, release
authority or production readiness.
