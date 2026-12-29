# Gate C Loop 1 Specification Review v0.1

Status: independent read-only review completed with provider-independent
synthetic qualification. Gate C activation remains **HOLD**. This review does
not authorize native provider interaction, real subscriber access, migration,
activation, campaign send, MailerLite retirement, merge, or deployment.

## Reviewed source and provenance

| Field                      | Value                                                                                   |
| -------------------------- | --------------------------------------------------------------------------------------- |
| Reviewed artifact          | `docs/brevo-gate-c-loop1-sdd.v0.2.md`                                                   |
| Worktree                   | `/Users/archimedes/Projects/cloud-city/codex-CLO-224-website-readiness`                 |
| Branch                     | `codex/CLO-224/website-readiness`                                                       |
| HEAD                       | `54cc915fda0e9e1d64076375582b4c699f12a50b`                                              |
| Applicable `main` base     | `fb7492bf549878987db627e16f3311b0103ff1b2`                                              |
| Final size                 | 528 lines / 38,447 bytes                                                                |
| Final SHA-256              | `6b5ba04bc77e8aaf0ebe241b419ce8eec477af3895bbf0aa359ef332bd09d37d`                      |
| Final Git blob fingerprint | `2f199b2f816f02e1dc0f99ae4b4eb76637c32864`                                              |
| Canonical location         | Correct local repository documentation path                                             |
| Durable Git retrievability | Open: the SDD remains untracked in this worktree and is not present in a clean checkout |
| Independent reviewer       | Fresh read-only Codex reviewer; no file or provider mutation                            |

The repository also contains a pre-existing modified
`src/components/signup/sign-up.module.css`; that styling change was preserved
exactly and excluded from this review and qualification work.

## Review disposition

No Blocker exists for the current planning-only, read-only posture. The selected
provider-native architecture remains sufficient for the bounded envelope when
paired with a private identity-level ledger and controlled procedure. No
material evidence justifies custom migration infrastructure, dual-write, or
indefinite synchronization.

### Findings resolved within scope

| Classification         | Finding                                                                                                                                          | Evidence and disposition                                                                                                                                                                                                                           | Confidence |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| Should Fix — resolved  | Consent, deliverability, marketing eligibility, DOI/transactional handling, and campaign handling were previously conceptual rather than tabular | SDD review addendum `GC-STATE-01` adds an explicit state/channel matrix and states that campaign blocklisting is not transactional suppression and DOI request acceptance is not confirmed consent                                                 | High       |
| Should Fix — resolved  | Concurrent state, interruption, duplicate execution, ambiguous outcome, and resumption controls needed more procedure detail                     | SDD adds snapshot identifier, watermark, content hash, operation key, checkpoints, readback-before-resume, no-retry ambiguity handling, and fresh withdrawal deltas; synthetic checks `SYN-PARTIAL-01`, `SYN-RESUME-01`, and `SYN-AMBIG-01` passed | High       |
| Should Fix — resolved  | Evidence access, retention, and cleanup were incomplete                                                                                          | SDD adds least-privilege access, no-raw-identity artifact rules, proposed retention disposition, native cleanup verification, and synthetic cleanup boundary under `GC-EVID-01`                                                                    | Medium     |
| Observation — resolved | The local native-qualification handoff said `T NOT TESTED` while the SDD preserved accepted bounded T evidence                                   | Handoff now distinguishes previously accepted bounded T evidence from any future separately authorized native continuation                                                                                                                         | High       |
| Should Fix — resolved  | Synthetic qualification was described but not executed                                                                                           | Provider-independent dry run is recorded in `docs/brevo-gate-c-loop1-synthetic-qualification.v0.1.md` with fictional inputs, expected/observed results, failures, checkpoints, acceptance mapping, and limitations                                 | High       |

### Open finding

| Classification    | Finding                                                                                                                  | Evidence and required disposition                                                                                                                                                                               | Confidence |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| Should Fix — open | The SDD is untracked, so the canonical path is locally retrievable but not durable in a clean checkout or branch history | Establish an approved Git or other canonical-record binding before treating the SDD as durably retrievable. No commit or merge is performed by this review because that authority was not granted in this cycle | High       |

## Fidelity and boundary review

The SDD remains faithful to the approved requirements and accepted decisions:

- The bounded Cloud City website milestone remains accepted independently of the
  actual CirquiTree negative-control failure; the release-specific exception,
  failed result, and verification control are unchanged.
- MailerLite remains authoritative and Brevo remains inactive.
- Candidate 1, accepted R/T evidence, residual personalization limitations,
  untested provider-state limitations, and the independent Web/QA VoiceOver
  follow-up remain preserved.
- Historical audience counts remain context only and are not a migration
  baseline.
- Marketing owns policy, assets, source snapshot, suppression ledger,
  reconciliation, stabilization, and send authority. Web owns the application
  contract, server-only wiring, artifact applicability, and technical rollback
  controls. Founder retains activation, cutover, rollback, stabilization exit,
  send, and retirement decisions.
- Stabilization exit remains separate from MailerLite retirement. No provider
  operation can be inferred from synthetic success or from a count-only
  reconciliation.

## Synthetic qualification result

The provider-independent run used 17 fictional `.invalid` source records that
normalized to 14 identities. It made zero provider calls and accessed zero real
subscriber records. All 15 final checks passed.

Coverage included:

- consent, deliverability, and marketing-eligibility separation;
- domain normalization without local-part over-normalization;
- compatible deduplication and conflicting-name quarantine;
- withdrawn, held, pending, bounced, junk, unknown, wrong-purpose, and
  campaign-blocklisted states;
- channel-specific suppression;
- suppression-before-eligibility ordering;
- withdrawal after the initial snapshot;
- interrupted partial work and checkpointed safe resumption;
- ambiguous outcome quarantine with no retry or fallback;
- identity-level reconciliation; and
- rollback preserving a withdrawal that occurred after cutover.

The first two harness attempts stopped on incorrectly constructed fixtures that
treated local-part case as case-insensitive. The fixtures were corrected to match
the SDD's conservative rule; the final run passed without changing the migration
rules. This harness defect is recorded, not hidden.

### Acceptance mapping

| Acceptance  | Result          | Boundary                                                                |
| ----------- | --------------- | ----------------------------------------------------------------------- |
| GC-MIG-01   | Synthetic PASS  | Deterministic fictional snapshot/map only; no real source snapshot      |
| GC-MIG-02   | Synthetic PASS  | Deterministic precedence, exclusion, deduplication, and quarantine      |
| GC-MIG-03   | Synthetic PASS  | Suppression set applied before eligibility and kept disjoint            |
| GC-MIG-04   | Synthetic PASS  | Simulated identity-level reconciliation had no unexplained discrepancy  |
| GC-MIG-05   | Not established | Requires separately authorized cross-provider withdrawal evidence       |
| GC-MIG-06   | Synthetic PASS  | Checkpoint, operation-key, interruption, ambiguity, and resume controls |
| GC-ROLL-01  | Synthetic PASS  | Rollback model preserved later withdrawal; native rollback untested     |
| GC-NEG-01   | Synthetic PASS  | Fail-closed negative controls in the model                              |
| GC-STATE-01 | Synthetic PASS  | Separate state/channel matrix is present and exercised                  |
| GC-EVID-01  | Planning PASS   | Access, retention, sanitized evidence, and cleanup rules are specified  |
| GC-OPS-01   | Not established | Monitoring and stabilization exit require an authorized operational run |
| GC-NAME-01  | Not established | Exact selected-template native name handling remains open               |

Synthetic PASS is procedure evidence only. It does not establish native
provider semantics, DOI/template applicability, deliverability, provider-state
translation, cross-provider withdrawal continuity, or production readiness.

## Native qualification proposal

Only these provider-specific questions remain material enough to consider a
targeted native qualification:

1. Exact selected DOI-template name handling for present and absent first names,
   if applicability evidence cannot close `GC-NAME-01`.
2. Native translation of held, pending, bounced, junk, ambiguous, and
   campaign-specific states into the separate ledger dimensions.
3. Suppression applicability and withdrawal continuity across the two providers,
   including readback after a controlled post-snapshot delta.

If authorized later, one isolated non-production proposal must bind a dedicated
list, fictional identities, exact selected template, operation budget,
credential/session separation, sanitized readback, cleanup, and stop conditions.
It must not repeat accepted R/T or MailerLite qualification without material
justification, deliberately generate spam complaints, or touch production.

## Consolidated Founder decisions

No duplicate decisions are requested. The existing decision package remains:

- confirm final sender, authenticated domain, and monitored Reply-To;
- confirm the one future-event production audience and exact DOI template;
- confirm the HTTPS confirmation destination and server-only binding;
- accept or revise tracking, retention, privacy, and processing posture;
- accept the explicit consent/deliverability/eligibility/channel matrix;
- accept the snapshot, checkpoint, quarantine, reconciliation, and
  suppression-preserving rollback controls;
- decide whether selected-template applicability closes `GC-NAME-01`;
- accept the proposed private-ledger retention disposition; and
- preserve the VoiceOver follow-up, CirquiTree exception, MailerLite authority,
  inactive Brevo transport, and separate MailerLite retirement decision.

## Minimum next execution envelope

1. Establish an approved durable binding for the SDD and this review/evidence
   package.
2. Marketing completes the non-mutating production decision ledger and privacy /
   retention acceptance.
3. Web verifies exact artifact/config applicability; Web/QA continues the
   independent VoiceOver track.
4. If exact-template applicability is not already evidenced, obtain separate
   approval for one isolated native qualification using the proposal above.
5. Keep any real-data migration, audience transfer, provider mutation, campaign,
   activation, rollback execution, and MailerLite retirement behind a new
   Founder-gated envelope.

## Plain-language status

The SDD is substantively sufficient and has passed an independent review with no
Blocker for the current HOLD posture. The synthetic migration dry run passed all
deterministic checks using fictional records only. Brevo is still off, MailerLite
is still authoritative, and no production data or provider state changed. The
remaining issues are durable Git/canonical binding, final Marketing asset and
privacy decisions, exact-template native evidence, and any future authorized
provider-state qualification.
