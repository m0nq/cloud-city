# Website analytics suspension — Loop 1 SDD v0.2

Status: Founder-approved implementation specification

Owner boundary: website privacy and optional analytics suspension

## Decision

Suspend optional GA4 from source code for this release line. The suspension is
explicit and fail-closed: it does not depend on `GA4_MEASUREMENT_ID` being
absent, empty, correctly scoped, or changed in a deployment environment.

The existing `GA4_MEASUREMENT_ID` declaration remains available for deliberate
future reactivation, but the application must not render `GoogleAnalytics` or
dispatch the explicit signup event while `isOptionalAnalyticsSuspended` is
true. No dependency, feature-flag service, consent platform, or new
infrastructure is introduced.

The candidate does not delete existing `_ga` cookies. It must not create or
refresh them; they retain their browser-defined expiry. Immediate removal is a
separate decision because cookie domain and path scope have not been qualified.

## Scope

- Add one existing-config-module suspension constant.
- Guard the root `GoogleAnalytics` render with the suspension and a trimmed
  measurement ID.
- Guard the explicit signup `form_submission` dispatch with the same
  suspension.
- Add or update focused source and browser tests.
- Record the bounded execution envelope and recovery procedure.

## Non-scope

- No analytics platform activation or reconfiguration.
- No consent interface, privacy-policy publication, dependency, feature flag,
  provider migration, or infrastructure.
- No GA4 data deletion or retention change.
- No cookie deletion beyond the browser's existing expiry behavior.
- No Brevo activation, MailerLite change, real subscriber access, send, merge,
  deployment, or production configuration mutation.

## Acceptance criteria

### Initialization and configuration

- `ANALYTICS-INIT-01`: With a populated `GA4_MEASUREMENT_ID`, the built
  application renders no GA4 bootstrap or analytics script.
- `ANALYTICS-INIT-02`: With an empty or absent `GA4_MEASUREMENT_ID`, the built
  application renders no GA4 bootstrap, script, or invalid `gaId` path.
- `ANALYTICS-INIT-03`: The source guard is explicit and shared by the
  initialization and event paths; changing only the environment value cannot
  reactivate collection.

### Events, navigation, and sensitive routes

- `ANALYTICS-EVENT-01`: Synthetic signup success dispatches no `gtag` event.
- `ANALYTICS-EVENT-02`: Synthetic signup failure dispatches no `gtag` event.
- `ANALYTICS-EVENT-03`: Client-side navigation, outbound event links, and
  ordinary page interaction dispatch no optional analytics event.
- `ANALYTICS-CONF-01`: The confirmation route remains usable and no analytics
  request contains its token query value, path, referrer, or event payload.

### Cookies and browser contexts

- `ANALYTICS-COOKIE-01`: A fresh browser context receives no new GA cookies.
- `ANALYTICS-COOKIE-02`: A returning context seeded with representative
  `_ga`/`_ga_*` cookies receives no new cookie, refresh, or replacement from
  the application. Existing cookies are not removed by this candidate.
- `ANALYTICS-COOKIE-03`: The browser network log contains no GA collection
  request, including cookieless requests, in either context.

### Functional and operational behavior

- `ANALYTICS-FUNC-01`: Website rendering, hydration, navigation, event-link
  presentation, newsletter validation, signup success, and signup failure
  remain functional.
- `ANALYTICS-FUNC-02`: Necessary subscription processing and existing
  operational monitoring remain unchanged.
- `ANALYTICS-DATA-01`: Existing historical GA4 data is preserved; the patch
  does not mutate provider data or retention settings.
- `ANALYTICS-RECOVERY-01`: Analytics failure or absence cannot break website
  or newsletter functionality.
- `ANALYTICS-REACT-01`: Release rollback or fix-forward does not automatically
  restore GA4. Reactivation requires an explicit source/configuration change,
  fresh tests, and separate approval.

## Validation strategy

1. Run focused Jest tests for the source guard and signup success/error paths.
2. Run the production-mode browser slice against the loopback provider with
   `GA4_MEASUREMENT_ID` empty, then repeat with a synthetic populated ID.
3. Intercept and abort every non-loopback request; record attempted, completed,
   and failed requests separately.
4. Cover fresh and returning browser contexts, cookie state, client navigation,
   outbound links, synthetic signup success/error, and a token-bearing
   confirmation URL.
5. Run repository lint, typecheck, full Jest, production build, and the
   existing production browser/axe gates.

Passing local tests prove candidate behavior only. They do not authorize
production release, provider activation, or confirmation-flow readiness.

## Recovery and reactivation

If the candidate fails before publication, fix forward on this branch or leave
the branch unchanged. Do not reset unrelated worktrees.

If a future release causes a website regression, recover with the known
suspension-capable exact SHA or a corrective PR. Reconcile the current main SHA,
deployment SHA, and failed verification before retrying. Do not restore GA4 as
part of unrelated release recovery.

To deliberately reactivate analytics, a separate change must set the source
suspension to inactive, confirm a valid measurement ID, re-qualify confirmation
URL/referrer protection, establish the approved consent and notice boundary,
run the full analytics browser slice, and receive the required Marketing and
Founder decisions. No current work authorizes that path.
