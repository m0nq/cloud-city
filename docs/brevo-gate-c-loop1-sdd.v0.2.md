# Brevo Gate C Loop 1 SDD v0.2

Status: Founder-authorized planning and readiness preparation. Production activation,
provider configuration, credential creation, audience access or transfer, campaign
sends, migration, rollback execution, deployment, and MailerLite retirement remain
separately gated and are not authorized by this document.

This version records the approved refinement of the prior Gate C Loop 1 handoff.
It supersedes the v0.1 planning summary recorded in the CLO-224 and CLO-30
canonical issue comments while preserving all accepted website, R/T, release,
accessibility, and provider-authority boundaries.

## 1. Decision summary

The bounded Cloud City website milestone is accepted independently of the
CirquiTree negative-control failure under a release-specific exception. The
CirquiTree failure, its existing test, and the release verification control remain
unchanged; the overall release workflow is not green. This exception is not a
standing waiver.

Gate C remains HOLD for Brevo activation. Candidate 1 remains the working
architecture: native Brevo DOI plus native campaign unsubscribe/resubscription.
MailerLite remains authoritative and Brevo remains inactive.

Provider-native capabilities plus a controlled operational procedure are
sufficient for the proposed one-time migration and stabilization envelope. A
custom migration service, permanent dual-write layer, or indefinite provider sync
is not justified. The required control is an identity-level reconciliation ledger
and evidence procedure owned by Marketing, with Web support for configuration,
runtime, and rollback behavior. That ledger is an operational control, not a new
production application infrastructure component.

This conclusion changes if any of the following cannot be established during the
separate execution gate: identity-level reconciliation, channel-correct
suppression, legacy withdrawal continuity, selected-template applicability, or a
rollback that preserves later withdrawals. In that case, the affected cohort and
communications remain held and a new infrastructure decision is required.

## 2. Direct evidence and evidence classes

### Verified and accepted

| Evidence                                                                                                                                            | Class                                    | Scope and limitation                                                                                                                                                                |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vercel deployment dpl_DfHn7Q2QijM5zxx8bBfpgJNPHEx5 bound to Git SHA fb7492bf549878987db627e16f3311b0103ff1b2                                        | Verified deployment applicability        | Applies to the accepted Cloud City artifact; does not qualify Brevo activation                                                                                                      |
| Production readback showed CC_API_KEY, GA4_MEASUREMENT_ID, HOST_DOMAIN, WORDPRESS_API_URL; no shared variables; no CC_SIGNUP_PROVIDER or CC_BREVO_* | Verified deployment-scoped configuration | Effective provider is MailerLite; secret values were not retrieved                                                                                                                  |
| Source defaults to MailerLite when CC_SIGNUP_PROVIDER is absent                                                                                     | Verified project behavior                | Project capability is distinct from deployment-scoped configuration                                                                                                                 |
| Cloud City copy, confirmation/unsubscribe disclosure, and Privacy Policy link                                                                       | Accepted website milestone               | No additional creative review or website reopening                                                                                                                                  |
| Cloud City positive release paths                                                                                                                   | Accepted reported release evidence       | Accepted under the bounded exception; full release workflow remains not green                                                                                                       |
| CirquiTree ordinary-presentation negative control                                                                                                   | Actual failed result                     | Preserved exactly; no weakening, skip, or remediation                                                                                                                               |
| R evidence                                                                                                                                          | Accepted qualification evidence          | Native DOI and confirmation, ordinary campaign, native unsubscribe/blocklist, consumed-link replay preserving the block, and fresh DOI confirmation restoring R in isolated list #6 |
| T evidence                                                                                                                                          | Accepted bounded withdrawal evidence     | Reused as recorded; does not establish every suppression type, stale-link behavior, or production readiness                                                                         |
| Candidate 1                                                                                                                                         | Accepted working architecture            | Not activation authority                                                                                                                                                            |
| MailerLite Gate B evidence                                                                                                                          | Accepted bounded provider evidence       | Nameless confirmation compatibility and historical name preservation are accepted within scope; residual path/state limitations remain                                              |

### Proposed decisions

| Decision             | Proposed resolution                                                                            | Required owner                                  |
| -------------------- | ---------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Purpose              | One audience purpose: receive emails about future Cloud City events                            | Marketing; Founder acceptance                   |
| Sender               | Cloud City / dreaming@cloudcityfestival.com                                                    | Marketing and Founder                           |
| Authenticated domain | Approved Cloud City sending domain only after provider readback                                | Marketing                                       |
| Reply-To             | cloud.city.events@gmail.com, subject to monitored-routing confirmation                         | Marketing and Founder                           |
| Audience             | One future-event audience; no Investor, fundraising, or unrelated-purpose identities           | Marketing                                       |
| DOI redirect         | https://www.cloudcityfestival.com/newsletter/confirmation                                      | Founder/Marketing and server-only configuration |
| Tracking             | Anonymous campaign and transactional tracking unless policy changes                            | Marketing                                       |
| Retention            | One-month transactional-log retention and no future full-message preview storage, if confirmed | Marketing                                       |
| Stabilization        | Proposed 72-hour evidence-based window with no campaign send until exit acceptance             | Founder/Marketing/Web                           |
| Authority transition | MailerLite remains authoritative until separately approved cutover                             | Founder/Marketing/Web                           |

### Missing evidence

- Final selected sender, authenticated domain, monitored Reply-To, production list,
  DOI template, and exact provider-side binding.
- Effective tracking, retention, privacy, and processing configuration.
- Selected-template native name handling, including absent-first-name behavior.
- Identity-level source snapshot, suppression set, conflict ledger, and current
  delta at action time.
- Native handling for held, bounced, junk, ambiguous, pending, and legacy-link
  states in the actual production transition scope.
- Verified withdrawal continuity across both providers during stabilization.
- Web/QA VoiceOver follow-up, which remains independent and deferred.

Historical counts, including the prior 115 / 6 / 6 / 127 planning partition, are
context only and must not be used as the current migration baseline.

## 3. Scope and non-scope

### In scope

- Versioned Gate C requirements and acceptance IDs.
- Marketing production decision ledger.
- Provider-native capability assessment.
- Synthetic/local qualification design for exact selected-template applicability.
- Suppression-first migration behavior and identity-level reconciliation rules.
- Pre-cutover, post-cutover, rollback, monitoring, stabilization, evidence, and
  stop-condition requirements.
- Safe parallel planning work and the next human approval envelope.
- Canonical evidence reconciliation in this document and the existing Linear
  CLO-224/CLO-30 records.

### Out of scope

- Retrieving real subscriber records or opening identity-bearing provider pages.
- Export, import, audience transfer, migration, provider configuration, credential
  creation, campaign send, DOI execution, Brevo activation, or MailerLite retirement.
- Custom migration infrastructure, dual-write, indefinite synchronization, or a
  new consent database.
- Repeating accepted R/T or MailerLite qualification without material evidence.
- Reopening the completed website milestone or changing the CirquiTree control.
- Closing the independent VoiceOver follow-up.

## 4. Provider-native sufficiency assessment

Brevo's native DOI flow provides the email identity, destination list, DOI template,
redirect, and optional attributes required for a bounded signup path. Brevo's
native contact state and channel-specific campaign blocklist provide destination
controls for suppression-first preparation. MailerLite already represents active,
unconfirmed, unsubscribed, bounced, and junk states and has explicit
re-subscription semantics.

These capabilities are sufficient when combined with:

1. a private, action-time source snapshot;
2. a normalized identity map;
3. a suppression/quarantine ledger;
4. provider-native readback after each controlled operation;
5. identity-level pre/post reconciliation; and
6. a human-owned rollback and stabilization procedure.

Native capabilities do not prove, by themselves:

- confirmed consent from an accepted DOI request;
- identity-level reconciliation from a count;
- transactional suppression from campaign blocklisting;
- the distinction between new, pending, held, legacy, and suppressed identities;
- that a configured asset is used by the exact deployed artifact; or
- that a rollback preserves later withdrawals.

No custom infrastructure should be introduced to compensate for an evidence gap
before the native capability and controlled procedure have been exercised at the
separate execution gate.

### Consent, deliverability, eligibility, and channel matrix

The following is the required operational interpretation for the migration
ledger. It separates consent, delivery health, marketing eligibility, DOI or
transactional handling, and campaign handling. It is not a claim that either
provider exposes every state with these exact labels.

| State                                       | Consent                         | Deliverability   | Marketing eligibility   | DOI/transactional action                                        | Campaign action | Disposition                                |
| ------------------------------------------- | ------------------------------- | ---------------- | ----------------------- | --------------------------------------------------------------- | --------------- | ------------------------------------------ |
| Confirmed, purpose-matching, no suppression | Confirmed                       | No known failure | Eligible                | No DOI replay; transactional use only under separate policy     | Eligible        | Import only after suppression verification |
| Pending DOI                                 | Not confirmed                   | Unknown          | Ineligible              | Preserve the pending route; no fallback or retry from migration | Do not send     | Hold                                       |
| Withdrawn/unsubscribed                      | Withdrawn                       | Not inferred     | Ineligible              | Do not infer transactional suppression from marketing state     | Suppress        | Preserve withdrawal                        |
| Bounced                                     | May be historical or unknown    | Failed           | Ineligible              | No send until separately dispositioned                          | Suppress        | Suppress/quarantine                        |
| Junk/spam                                   | May be historical or unknown    | Unsafe/unknown   | Ineligible              | No send until separately dispositioned                          | Suppress        | Suppress/quarantine                        |
| Held, ambiguous, or unknown                 | Unknown                         | Unknown          | Ineligible              | No DOI replay, retry, or fallback                               | Do not send     | Quarantine                                 |
| Campaign-blocklisted only                   | Not inferred                    | Not inferred     | Ineligible for campaign | Do not infer transactional eligibility or suppression           | Suppress        | Channel-specific hold                      |
| Wrong purpose or audience                   | Not sufficient for this purpose | Not inferred     | Ineligible              | No action for this purpose                                      | Do not send     | Exclude                                    |

The ledger must keep these dimensions separate. A campaign blocklist is not
transactional suppression, a successful DOI request is not confirmed consent,
and a deliverability failure is not a withdrawal decision.

## 5. Production decision ledger

Marketing owns policy and asset decisions. Web owns the application contract,
server-only wiring, release evidence, and technical rollback controls. Founder
owns final acceptance, activation, cutover, rollback authorization, stabilization
exit, send authority, and retirement.

| Ledger item          | Current disposition                                                                                      | Evidence required before activation                                                 |
| -------------------- | -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Purpose and copy     | Approved future-event purpose; deployed supporting copy and Privacy Policy link accepted                 | Preserve exact copy and privacy-link readback                                       |
| Sender identity      | Proposed, not final                                                                                      | Provider sender readback and Founder/Marketing acceptance                           |
| Authenticated domain | Missing final selected asset                                                                             | Domain authentication evidence bound to sender                                      |
| Reply-To             | Proposed monitored Gmail route                                                                           | Monitoring acceptance and final record                                              |
| Production list      | Missing exact list asset                                                                                 | List ID/name, purpose, isolation, automation posture                                |
| DOI template         | Missing exact selected template                                                                          | Template ID, active status, sender/domain binding, exact copy and redirect behavior |
| Redirect             | Proposed exact HTTPS destination                                                                         | Owner approval and server-only environment evidence                                 |
| Tracking             | Intent-level only                                                                                        | Effective campaign/transactional settings and privacy disposition                   |
| Retention            | Intent-level only                                                                                        | Effective log/preview retention settings                                            |
| Processing/privacy   | Supporting disclosure accepted; processing evidence incomplete                                           | Current policy and processor/tracking/retention alignment                           |
| Name handling        | MailerLite nameless compatibility accepted for bounded evidence; selected production template unverified | Exact selected-template present/absent-name evidence                                |
| Subscriber state     | Narrow evidence accepted; held/bounced/junk/ambiguous remain gaps                                        | Native state mapping, quarantine, and fail-closed readback                          |
| Abuse/duplicates     | Honeypot and same-form lock preserved; distributed and cross-session controls not demonstrated           | Risk acceptance or separately approved smallest effective control                   |

## 6. Suppression-first migration specification

### Authority and freeze

MailerLite remains the authority until separately accepted cutover. Before any
future migration execution, establish an action-time snapshot and a bounded
change freeze for the selected scope. No eligible import or send begins while the
snapshot, suppression set, destination controls, or reconciliation method is
ambiguous.

There is one public signup route. Do not create indefinite dual-write, dual-live
audience, or dual-sending behavior. During stabilization, MailerLite remains
available for historical evidence, unresolved held identities, legacy pending
confirmations, legacy withdrawal requests, and recovery.

### Snapshot, checkpoint, and safe resumption

Every future run receives a private snapshot identifier, source/provider scope,
capture timestamp, source event watermark or equivalent high-water mark, content
hash, and owner. Each operation receives a deterministic private operation key
derived from the snapshot identifier, normalized identity, purpose, and
destination. These values stay out of repository and issue artifacts.

The ledger records these checkpoints: `prepared`,
`suppressions_applied_verified`, `post_snapshot_delta_reconciled`,
`eligible_action_started`, `eligible_action_partial`, `reconciled`, and
`rollback_ready`. A checkpoint records expected result, observed result,
identity-level disposition, and the next safe action.

On interruption, freeze the affected scope and read back destination state before
resuming. A successful operation with matching readback is skipped; a not-started
operation may run once; a partial or ambiguous operation is quarantined until
identity-level reconciliation resolves it. Duplicate execution compares the
operation key and provider readback and never relies on an assumed provider
idempotency guarantee. No ambiguous result is retried, replayed, or treated as
success. A fresh withdrawal delta is required before each eligible batch and
before rollback recovery.

### Identity normalization

The canonical migration identity is the provider-recognized email identity.

- Trim surrounding whitespace.
- Normalize Unicode representation conservatively.
- Case-fold the domain for comparison.
- Do not apply Gmail dot removal, plus-tag removal, or other provider-specific
  local-part transformations unless explicitly established.
- Prefer provider IDs and exact provider readback when available.
- Never merge by first name, last name, display name, or approximate match.
- Preserve source email, provider identifiers, provenance, status, reason, and
  timestamps in the private operator ledger; do not place real identities in
  Codex context or repository artifacts.

### Deduplication and conflict precedence

Deduplicate only exact normalized identities with a shared purpose and compatible
provenance. Empty fields do not overwrite non-empty destination fields. Conflicting
names or provenance do not change eligibility; they quarantine the identity.

Apply this precedence when records disagree:

1. Explicit withdrawal, native blocklist, hard bounce, or junk/spam suppression.
2. Held, pending, unknown-provenance, manual-source, or ambiguous state.
3. Wrong-purpose or unauthorized-audience exclusion.
4. Confirmed, purpose-matching, unsuppressed eligible identity.

The newest reliable suppression/withdrawal event wins over older active evidence.
No automatic resubscribe, DOI replay, forced merge, or reactivation is allowed.
Legitimate re-consent is a separate policy decision.

### Exclusion and quarantine

Exclude or quarantine withdrawn, unsubscribed, blocklisted, bounced, junk,
pending, held, unknown-provenance, wrong-purpose, invalid, duplicate-conflict,
destination-collision, or unreadable-state identities. Every quarantine entry
needs a reason, source/provider scope, owner, decision state, and disposition
path. Quarantine is not deletion and not automatic resubscription.

### Pre-cutover verification

Before any future production import:

1. Verify sender, domain, Reply-To, list, DOI template, redirect, tracking,
   retention, and server-only configuration.
2. Verify destination isolation and absence of unexpected contacts or automation.
3. Establish the current source snapshot and fresh suppression delta.
4. Apply and read back suppressions before eligible identities.
5. Confirm suppression and eligible sets are disjoint.
6. Reconcile provider reports by identity, not count alone.
7. Stop on any partial, ambiguous, unexpected, or unexplained result.

### Post-cutover and withdrawal continuity

After separately authorized cutover, verify the intended route, pending DOI
behavior, suppression of held/bounced/junk/ambiguous identities, and every
withdrawal in either provider. During stabilization, reconcile confirmations,
withdrawals, bounces, junk events, ambiguous outcomes, route errors, and provider
state changes at identity level. If continuity cannot be established, hold the
affected identity and related communications.

### Rollback

Rollback pauses Brevo signup and sending as needed, preserves all post-cutover
confirmations and suppressions, and restores MailerLite only under separate
authorized recovery.

Rollback must not replay all active identities, restore later withdrawal, discard
new consent or suppression, automatically resubscribe suppressed states, or use
dual-write as recovery. Before resuming communications, apply the post-cutover
suppression delta to the restored route and verify identity-level disjointness.
If that cannot be proved, fail closed.

### Monitoring and stabilization

The proposed initial stabilization window is 72 hours after approved cutover, with
no campaign send until acceptance. Monitor DOI outcomes, pending/confirmed
transitions, withdrawals, native suppression, bounced/junk events, held and
ambiguous identities, duplicate/collision outcomes, route/provider errors,
unexpected automation, and identity-level reconciliation deltas.

Exit requires zero unauthorized activation, zero held-identity activation, zero
unintended restoration, zero unexplained identity discrepancies, no unresolved
material state mismatch, and explicit owner acceptance. Zero activity is not
evidence of correctness.

## 7. Synthetic qualification plan

This plan is for a future separately approved execution envelope. It does not
execute provider operations in this task.

The provider-independent fictional-record dry run is complete and recorded in
`docs/brevo-gate-c-loop1-synthetic-qualification.v0.1.md`. It qualifies the
procedure's deterministic behavior only; it does not qualify native provider
semantics or authorize real-data execution.

### Objective and preconditions

Qualify only the applicability gap for the exact selected production DOI template
and native name handling. Reuse accepted R/T and MailerLite evidence. If the
selected template has the same attribute contract and is already evidenced, close
the gap by applicability evidence and do not run a provider test. If it differs,
obtain separate approval for one isolated non-production check.

The future check requires a dedicated non-sending list, fresh synthetic identities,
no real subscriber overlap, no campaign, no production identity, and no production
configuration change.

### Local and synthetic checks

| ID              | Scenario                                                   | Expected result                               |
| --------------- | ---------------------------------------------------------- | --------------------------------------------- |
| SYN-CONFIG-01   | Selector absent                                            | MailerLite remains default                    |
| SYN-CONFIG-02   | Brevo selector without complete server-only config         | Fail closed; no request                       |
| SYN-REDIRECT-01 | Wrong host/path/fragment/credentials/non-HTTPS redirect    | Reject configuration                          |
| SYN-NAME-01     | First name present                                         | Send only approved native attribute           |
| SYN-NAME-02     | First name absent                                          | Omit attribute; do not send empty value       |
| SYN-STATUS-01   | DOI request accepted                                       | Confirmation requested, not confirmed consent |
| SYN-STATUS-02   | Unexpected 2xx, 3xx, 429, 5xx, timeout, or transport error | Ambiguous; no retry or fallback               |
| SYN-STATE-01    | Withdrawn, bounced, junk, held, or ambiguous fixture       | Suppressed/held/quarantined; never eligible   |
| SYN-ROLLBACK-01 | Withdrawal after activation followed by rollback           | Withdrawal remains suppressed                 |

If exact-template applicability remains unproven, the conditional native check uses
at most one named and one nameless synthetic identity, the selected template, the
dedicated non-sending list, and sanitized provider readback. It does not run a
campaign or touch a real identity.

Stop for collision, unexpected list contents, automation, unintended send,
provider-state mismatch, unreadable state, credential/surface separation failure,
or any request to repeat R/T.

## 8. Acceptance IDs

| ID           | Acceptance                                                                                                                          |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| GC-WEB-01    | Exact deployed Cloud City artifact accepted under the release-specific exception; CirquiTree FAIL and its control remain unchanged. |
| GC-CONFIG-01 | Deployment/SHA applicability and effective MailerLite authority evidenced without exposing values.                                  |
| GC-ASSET-01  | Sender, domain, Reply-To, list, template, redirect, tracking, retention, privacy, and processing ledger accepted.                   |
| GC-NAME-01   | Exact selected-template name handling evidenced or receives one justified isolated check.                                           |
| GC-MIG-01    | Current snapshot and normalized identity map exist under private human control.                                                     |
| GC-MIG-02    | Deduplication, precedence, exclusion, and quarantine rules are deterministic.                                                       |
| GC-MIG-03    | Suppressions are established before eligible import and remain disjoint.                                                            |
| GC-MIG-04    | Pre/post identity reconciliation has zero unexplained discrepancies.                                                                |
| GC-MIG-05    | Withdrawal continuity is preserved across providers during stabilization.                                                           |
| GC-ROLL-01   | Rollback cannot restore subsequent withdrawal or stale eligibility.                                                                 |
| GC-OPS-01    | Monitoring, ownership, alerting, stabilization, and exit evidence accepted.                                                         |
| GC-NEG-01    | Unauthorized activation, held activation, unintended restoration, and ambiguous-success interpretation fail closed.                 |
| GC-A11Y-01   | VoiceOver remains independent, Web/QA-owned, and explicitly deferred.                                                               |

Review addendum acceptance IDs:

- `GC-MIG-06`: snapshot watermark, checkpoint, operation-key,
  interruption, duplicate-execution, and safe-resumption controls are evidenced.
- `GC-STATE-01`: consent, deliverability, marketing eligibility,
  DOI/transactional handling, and campaign handling remain separate ledger
  dimensions.
- `GC-EVID-01`: private-ledger access, retention, sanitized evidence, and
  cleanup are accepted before any real-data operation.

Positive evidence must include exact scope, provider, artifact/deployment identity,
timestamp, owner, expected result, observed result, and sanitized readback.
Negative evidence must preserve the failure and control definition.

The raw source snapshot and identity-level ledger are restricted to the named
Marketing operator and Founder-authorized delegate in the approved private
workspace. Web receives only the minimum sanitized technical fields needed for
runtime or reconciliation support. No raw identity, provider export, credential,
mailbox content, or link is placed in Codex context, repository files, or issue
comments. The proposed retention disposition is to keep the raw ledger only
through the 72-hour stabilization window plus the Marketing-approved post-exit
continuity window (planning default: 30 days), then delete raw identities and
retain only the sanitized decision/evidence summary. Marketing privacy and
processing approval controls the final duration.

Cleanup is part of evidence acceptance. A native qualification run must verify
temporary provider artifacts are deactivated or otherwise disposed of, then
remove the corresponding local credential and verify absence. A synthetic run
using only fictional `.invalid` identities has no provider cleanup obligation;
its transient process output is discarded and its sanitized result may remain in
the canonical evidence record.

## 9. Ownership and safe parallel work

Marketing owns purpose, audience, sender/domain, Reply-To, DOI template, privacy,
processing, tracking, retention, source snapshot, suppression policy, migration
ledger, reconciliation acceptance, stabilization, and send authority.

Web owns the signup/confirmation contract, server-only configuration, provider
selection behavior, exact artifact/runtime applicability, technical readback
support, and rollback controls if separately authorized. Web does not reopen the
accepted website milestone.

Web/QA owns the independent VoiceOver follow-up and must not present synthetic
browser evidence as native VoiceOver evidence.

Founder owns final production assets, credentials/configuration, audience transfer,
activation, cutover, rollback authorization, stabilization exit, send authority,
and MailerLite retirement.

Safe parallel work:

1. Marketing completes the non-mutating asset/config/policy ledger.
2. Web records exact source/deployment behavior.
3. Web/QA maintains the independent VoiceOver track.
4. Marketing prepares sanitized migration disposition and reconciliation fixtures.
5. Web and Marketing compare the selected template against accepted evidence.

No parallel track may create credentials, access real subscriber rows, mutate
configuration, send a campaign, transfer an audience, activate Brevo, or retire
MailerLite.

## 10. Human boundaries and stop conditions

Separate explicit human approval is required before creating credentials, changing
provider assets, retrieving real records, exporting/importing, applying provider
suppressions, activating Brevo, sending campaigns, executing cutover/rollback,
accepting stabilization exit, or retiring MailerLite.

Stop and return HOLD for configuration mismatch, exposed credential, missing
selected-template applicability, any active withdrawn/bounced/junk/held/pending/
ambiguous identity, unexpected automation/send/provider state, partial or
ambiguous provider operation, nonzero unexplained identity discrepancy, a rollback
that can restore later withdrawal, or a request to repeat accepted qualification
without material evidence.

## 11. Consolidated Founder decisions

1. Confirm or revise the proposed sender, authenticated domain, and Reply-To.
2. Confirm the one future-event audience and exact Brevo list.
3. Confirm the exact DOI template and selected name-handling contract.
4. Confirm the exact redirect and server-only configuration path.
5. Accept or revise tracking, retention, privacy, and processing posture.
6. Accept suppression-first precedence, quarantine, identity reconciliation, and
   no-automatic-reactivation rules.
7. Accept the one-route transition, bounded stabilization window, and
   suppression-preserving rollback.
8. Confirm whether selected-template evidence closes GC-NAME-01.
9. Preserve the independent VoiceOver follow-up and release-specific CirquiTree
   exception without weakening verification.

## 12. Next execution envelope

### Stage 1 — non-mutating decision ledger

Marketing records final production assets and policy decisions. Web verifies
artifact/config applicability. Web/QA maintains the independent VoiceOver track.

Exit: GC-ASSET-01, GC-CONFIG-01, and GC-A11Y-01 are accepted or have explicit
owned blockers.

### Stage 2 — conditional selected-template qualification

Only if applicability is not already established, execute the isolated native
check under a separate approval. No campaign, production identity, migration, or
activation is included.

Exit: GC-NAME-01 is accepted or the selected template is not eligible for the
current application contract.

### Stage 3 — suppression-first dry run

Marketing privately prepares the action-time source snapshot, normalized identity
map, suppression/quarantine ledger, expected destination state, and reconciliation
report. No provider import or audience transfer occurs in this stage.

Exit: GC-MIG-01 through GC-MIG-04 are reviewable with zero unexplained identity-level
discrepancies in the dry-run model.

### Stage 4 — activation decision

Founder, Marketing, and Web review the asset ledger, native qualification,
suppression-first report, withdrawal continuity, rollback, monitoring, and stop
conditions. A separate activation/migration envelope is required for any provider
or audience mutation.

## 13. Plain-language status

The website milestone is accepted, and its production provider is verified as
MailerLite for the exact deployed artifact. Brevo is still off. The migration does
not need a custom service yet: native provider controls plus a careful,
identity-by-identity operating procedure are enough for the next safe stage. The
provider-independent synthetic dry run passed its deterministic checks. The
remaining work is to choose and verify exact production assets, prove selected
template name handling and native state translation, and obtain a separate
Founder decision before any real-data migration or activation.

## 14. Canonical references

- CLO-224 Gate C preparation comment:
  https://linear.app/cloud-city-fest/issue/CLO-224/web-establish-production-readiness-for-brevo-signup-activation#comment-7106a34e-3008-40ba-b4a5-d79a32c397ce
- CLO-30 Marketing coordination comment:
  https://linear.app/cloud-city-fest/issue/CLO-30/clo-email-platform-brevo-migration-planning#comment-5103be32-7cd4-48dd-9eaa-fb549a68d9cd
- Provider selection behavior: ../src/utils/api/newsletter-signup-provider.ts
- Deployment configuration example: ../.env.example
- Cloud City/CirquiTree smoke control: ../e2e/public-presentation-smoke.spec.ts
- Provider-independent synthetic qualification: brevo-gate-c-loop1-synthetic-qualification.v0.1.md
- Release workflow: ../.github/workflows/gh-actions.yml
- Brevo DOI API: https://developers.brevo.com/reference/create-doi-contact
- Brevo blocklisted import: https://help.brevo.com/hc/en-us/articles/5317230365074-Import-a-list-of-blocklisted-contacts
- Brevo blocklist types: https://help.brevo.com/hc/en-us/articles/209458705-FAQs-What-are-the-different-types-of-blocklisted-contacts
- MailerLite subscriber API: https://developers.mailerlite.com/api/subscribers
