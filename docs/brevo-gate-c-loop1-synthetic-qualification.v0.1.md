# Gate C Loop 1 Synthetic Qualification v0.1

Status: completed provider-independent dry run. This artifact records fictional
fixture behavior only. It is not native Brevo evidence, does not authorize
provider interaction, and does not establish production migration readiness.

## Run provenance

| Field                    | Value                                                                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Run time                 | 2026-12-29T03:35:38Z                                                                                                      |
| Worktree                 | `/Users/archimedes/Projects/cloud-city/codex-CLO-224-website-readiness`                                                   |
| Branch                   | `codex/CLO-224/website-readiness`                                                                                         |
| Git HEAD                 | `54cc915fda0e9e1d64076375582b4c699f12a50b`                                                                                |
| Applicable `main` base   | `fb7492bf549878987db627e16f3311b0103ff1b2`                                                                                |
| SDD artifact             | `docs/brevo-gate-c-loop1-sdd.v0.2.md`                                                                                     |
| SDD SHA-256              | `40bd1aedeefee21f8785f9121eb9588debb4c22af3db1fa89704419f6cd56121`                                                        |
| SDD Git blob fingerprint | `82c258324b8218d94fdb55e2b8eebda2f56db6ca`                                                                                |
| SDD tracked status       | Untracked in this worktree at review time; content is locally retrievable but not yet durable in committed branch history |
| Qualification mode       | In-memory provider-independent evaluator; no production migration software created                                        |
| Provider calls           | 0                                                                                                                         |
| Real subscriber records  | 0                                                                                                                         |

## Method and boundaries

The run exercised the SDD's suppression-first procedure with fictional
`.invalid` identities. It modeled normalization, deduplication, conflict
precedence, eligibility classification, channel-specific restrictions,
suppression-before-eligibility, post-snapshot withdrawal, interrupted work,
ambiguous outcomes, checkpointed resumption, identity-level reconciliation, and
withdrawal-preserving rollback.

The evaluator did not access Brevo, MailerLite, a mailbox, credentials, provider
configuration, a campaign, an audience, or any real identity. It did not prove
provider-native state translation, DOI behavior, deliverability, or
cross-provider withdrawal continuity.

## Fictional inputs and expected classification

All records below were synthetic. The local part is case-preserving; only the
domain is case-folded, as required by the SDD. Compatible duplicates are shown
as separate source records and are expected to collapse to one identity.

| Source records                                                                                               | Normalized identity                | Expected result                                              |
| ------------------------------------------------------------------------------------------------------------ | ---------------------------------- | ------------------------------------------------------------ |
| `s-active-01`: `active@example.invalid`; active confirmed; future events                                     | `active@example.invalid`           | Eligible                                                     |
| `s-withdrawn-01`: `Alice@Example.invalid`; active; then `s-withdrawn-02`: `Alice@example.invalid`; withdrawn | `Alice@example.invalid`            | Suppressed; newer withdrawal wins                            |
| `s-held-01`: `held@example.invalid`; held                                                                    | `held@example.invalid`             | Quarantine                                                   |
| `s-pending-01`: `pending@example.invalid`; pending                                                           | `pending@example.invalid`          | Quarantine                                                   |
| `s-bounced-01`: `bounced@example.invalid`; bounced                                                           | `bounced@example.invalid`          | Suppressed                                                   |
| `s-junk-01`: `junk@example.invalid`; junk                                                                    | `junk@example.invalid`             | Suppressed                                                   |
| `s-ambiguous-01`: `ambiguous@example.invalid`; unknown state                                                 | `ambiguous@example.invalid`        | Quarantine                                                   |
| `s-channel-01`: `campaign-blocked@example.invalid`; campaign blocklisted                                     | `campaign-blocked@example.invalid` | Marketing-suppressed; transactional eligibility not inferred |
| `s-purpose-01`: `wrong-purpose@example.invalid`; investor purpose                                            | `wrong-purpose@example.invalid`    | Excluded                                                     |
| `s-dedupe-01` and `s-dedupe-02`: compatible `Dedupe@example.invalid` records                                 | `Dedupe@example.invalid`           | One eligible identity                                        |
| `s-conflict-01` and `s-conflict-02`: conflicting names for `Conflict@example.invalid`                        | `Conflict@example.invalid`         | Quarantine                                                   |
| `s-later-01`: `later@example.invalid`; active at snapshot                                                    | `later@example.invalid`            | Eligible at snapshot, then removed by later withdrawal       |
| `s-partial-a`: `partial-a@example.invalid`; active                                                           | `partial-a@example.invalid`        | Eligible, then suppressed on post-cutover withdrawal         |
| `s-partial-b`: `partial-b@example.invalid`; active                                                           | `partial-b@example.invalid`        | Eligible                                                     |

Observed classification summary before the post-snapshot delta: 5 eligible, 4
suppressed, 4 quarantined, and 1 excluded across 14 normalized identities.

## Expected and observed checks

| ID              | Scenario                                                     | Expected                                                           | Observed                                                    | Result |
| --------------- | ------------------------------------------------------------ | ------------------------------------------------------------------ | ----------------------------------------------------------- | ------ |
| SYN-NORM-01     | Trim and domain case normalization                           | `Active@example.invalid`                                           | `Active@example.invalid`                                    | PASS   |
| SYN-NORM-02     | Do not collapse local-part case                              | Distinct identities                                                | Distinct identities                                         | PASS   |
| SYN-DEDUP-01    | Compatible duplicate records                                 | 2 source records, 1 identity                                       | 2 source records, 1 identity                                | PASS   |
| SYN-PREC-01     | Newer withdrawal overrides older active state                | Suppressed                                                         | Suppressed                                                  | PASS   |
| SYN-STATE-01    | Held, pending, bounced, junk, and unknown states fail closed | Quarantine/suppressed by state                                     | Matched expected classification                             | PASS   |
| SYN-CHANNEL-01  | Campaign blocklist remains channel-specific                  | Suppress marketing eligibility; infer no transactional eligibility | Matched expected restriction                                | PASS   |
| SYN-CONFLICT-01 | Conflicting duplicate names                                  | Quarantine                                                         | Quarantine                                                  | PASS   |
| SYN-PURPOSE-01  | Wrong-purpose identity                                       | Exclude                                                            | Exclude                                                     | PASS   |
| SYN-SUPPRESS-01 | Suppression precedes eligibility                             | Suppressed set disjoint from eligible set                          | Disjoint                                                    | PASS   |
| SYN-WITHDRAW-01 | Withdrawal after initial snapshot                            | Remove before eligibility action                                   | `later@example.invalid` removed                             | PASS   |
| SYN-PARTIAL-01  | Interrupted import and resumption                            | No duplicate successful operation                                  | Unique operation keys; resume applied only pending identity | PASS   |
| SYN-RESUME-01   | Safe resumption after later withdrawal                       | Do not re-add withdrawn identity                                   | `later@example.invalid` absent                              | PASS   |
| SYN-AMBIG-01    | Ambiguous outcome and duplicate execution                    | Hold, quarantine, and do not retry                                 | Retry count 0; quarantined                                  | PASS   |
| SYN-ROLLBACK-01 | Withdrawal after cutover followed by rollback                | Do not restore withdrawn identity                                  | `partial-a@example.invalid` absent                          | PASS   |
| SYN-RECON-01    | Identity-level reconciliation                                | No unexplained discrepancy                                         | Empty discrepancy set                                       | PASS   |

## Checkpoints and observed operation sequence

1. `suppression_applied = pass`; no eligibility action was taken before the
   suppression model existed.
2. `post_snapshot_delta_reconciled = pass`; `later@example.invalid` was removed
   before import after a newer withdrawal event.
3. The eligible operation was interrupted after successful actions for
   `active@example.invalid`, `Dedupe@example.invalid`, and
   `partial-a@example.invalid`.
4. Resumption applied only `partial-b@example.invalid`; successful operation keys
   were not repeated.
5. The ambiguous operation for `ambiguous@example.invalid` was quarantined with
   zero retries or fallback.
6. Rollback removed `partial-a@example.invalid` after its post-cutover
   withdrawal and retained the other reconciled eligible identities.

## Acceptance mapping

| Acceptance ID | Synthetic result | Evidence boundary                                                                                                |
| ------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------- |
| GC-MIG-01     | Synthetic PASS   | Fixture snapshot and normalized identity map are deterministic; no real source snapshot exists                   |
| GC-MIG-02     | Synthetic PASS   | Deduplication, precedence, exclusions, and quarantine are deterministic in the model                             |
| GC-MIG-03     | Synthetic PASS   | Suppression-before-eligibility ordering and set disjointness pass                                                |
| GC-MIG-04     | Synthetic PASS   | Simulated pre/post identity reconciliation has no unexplained discrepancy                                        |
| GC-MIG-05     | Not established  | Cross-provider withdrawal continuity requires separately authorized native evidence                              |
| GC-ROLL-01    | Synthetic PASS   | Simulated rollback preserves a later withdrawal; provider rollback remains untested                              |
| GC-NEG-01     | Synthetic PASS   | Unauthorized activation, held activation, unintended restoration, and ambiguous success fail closed in the model |
| GC-OPS-01     | Not established  | Monitoring and stabilization exit require a future authorized operational run                                    |
| GC-NAME-01    | Not established  | Exact selected-template native name handling remains open                                                        |

## Failures, corrections, and limitations

The first two in-memory attempts stopped on fixture assertions. The fixtures
incorrectly treated local-part case as case-insensitive and therefore failed to
represent the SDD's conservative normalization rule. The fixture records and
assertions were corrected; the final run passed all 15 checks. This was a
qualification-harness construction defect, not a migration-rule or provider
failure. No SDD content was changed to make the assertions pass.

The final synthetic PASS does not close native evidence gaps. In particular, it
does not establish exact DOI-template applicability, native held/bounced/junk/
ambiguous state translation, deliverability, withdrawal continuity across
MailerLite and Brevo, provider-side partial-operation semantics, or a real
stabilization window. It does not authorize any native qualification or
production operation.

No cleanup of provider state was required: no provider row, credential, mailbox,
campaign, audience, or external artifact was created. The in-memory process
ended after emitting sanitized results; only fictional `.invalid` identities are
retained in this evidence artifact.

## Disposition

The suppression-first, provider-native architecture remains sufficient for the
bounded planning envelope. The synthetic run supports the controlled procedure
and private reconciliation-ledger design without justifying custom migration
infrastructure, dual-write, or indefinite synchronization.

Gate C activation remains **HOLD**. Native qualification remains a separate,
targeted proposal only for exact-template name handling, suppression
applicability, and provider-state translation, with no native mutation
authorized by this cycle.
