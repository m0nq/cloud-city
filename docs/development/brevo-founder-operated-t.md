# Keychain-backed Brevo T execution handoff v0.6

This is the fixed, keychain-backed procedure for the already-approved bounded T
experiment. It is an execution handoff, not an authorization to change
production. Previously accepted bounded T evidence remains accepted within its
recorded scope. This handoff describes a separate optional native qualification
continuation and does not add provider evidence or change Candidate 1.

The procedure uses the smallest fixed-purpose runner that materially reduces
operator error and limits authenticated calls. It reuses the repository's
existing macOS Keychain provider and is not the historical operator: that
operator persists the API key in `native-qualification-runtime.json` and has
incompatible preparation constants.

The current continuation uses the same runner in `--resume-existing` mode. It
starts at cumulative attempt 6 from the already reconciled five-attempt ledger;
it does not replay either DOI request and cannot make a new DOI request. The
seeded second DOI result is `accepted_pending` because HTTP 204 is only
provisional evidence and must be corroborated by the pending readback, mailbox
link evidence, contact readbacks, campaign, withdrawal, and final list state.

## Prerequisites and separation

The Founder must create the Brevo key and store it from a private browser and
private terminal that are outside Codex, WebStorm automation, browser
accessibility inspection, computer-use observation, screen sharing, transcript
capture, terminal logging, and agent-controlled shells. This is an actual
human/session boundary; a prompt, `T_CONTROL>` marker, or “private” field
inside an observed surface is not sufficient. The runner itself may run in the
ordinary Codex terminal because it reads only the named Keychain item and never
prints the credential. If the private creation/storage boundary cannot be
established, stop before key creation.

Use the reviewed worktree, with dependencies already installed and the
repository unchanged since review. Do not run through `script`, shell tracing,
IDE run capture, a shared terminal, or a browser visible to an agent. Do not
place the key in an argument, environment file, shell history, clipboard,
transcript, screenshot, log, or chat message. Do not inspect unrelated
Keychain entries or modify Keychain access controls.

The fixed Keychain identity is:

```text
service=com.cloudcity.brevo.qualification
account=cloud-city-brevo-qualification
label=Cloud City isolated DOI qualification
```

The Founder has the previously qualified fresh alias of the
Founder-controlled mailbox. Do not create a mailbox or inspect unrelated
mailbox content. List #6 and R are preserved and untouched. List #9 is the
dedicated isolated list and must be empty at action time.

## Credential-free checks

From the reviewed worktree, Codex runs:

```zsh
zsh scripts/qualification/brevo-founder-preflight.zsh
corepack pnpm exec tsx scripts/qualification/brevo-founder-t-runner.ts
```

Run the preflight first. Do not start the runner until the private Keychain
storage interaction below has completed and the metadata-only presence check
has passed.

Before storing a new key, the named Keychain item must be absent. A
metadata-only lookup must return the normal macOS `security` not-found status
(exit `44`); an existing item or an unknown Keychain error stops the procedure.

```zsh
set +e
/usr/bin/security find-generic-password \
  -a 'cloud-city-brevo-qualification' \
  -s 'com.cloudcity.brevo.qualification' \
  >/dev/null 2>&1
keychain_status=$?
set -e
test "$keychain_status" -eq 44
```

The first command must emit exactly the following classes of evidence:

```text
synthetic_signup_tests=pass
noncredentialed_connectivity=provider_reached http_status=401 curl_exit=0
preflight=pass secret_input=none provider_state=unchanged
```

The connectivity check is a credential-free GET of the approved template
endpoint `https://api.brevo.com/v3/smtp/templates/9`. It does not create a
provider request that changes state. Any test, transport, timeout, TLS,
unexpected HTTP, or unexpected-response failure stops the procedure.

For the Founder-approved continuation of the existing run, after the private
Keychain storage interaction and metadata-only presence check pass, use:

```zsh
corepack pnpm exec tsx scripts/qualification/brevo-founder-t-runner.ts --resume-existing
```

Before starting continuation, verify the existing sanitized ledger is intact:
attempts 1–3 are list #9 empty, active template, and collision clear; attempt 4
is DOI 201; attempt 5 is DOI 204; the two mailbox messages are the preserved
same-time, same-recipient messages with distinct direct destinations; and no
confirmation link has been activated. If any condition is not established,
stop without an authenticated request.

## Action-time setup

After the credential-free preflight passes, inspect the local runner command
and bind the following exact manifest:

1. In the private Brevo browser, create one temporary restricted key with the
   shortest practical expiry,
   `Transactional email = All`, `Contacts = All`, and every other permission
   `None`; MCP and any unused access are disabled.
2. In the same private terminal, store the one-time key with this exact
   command, leaving `-w` last so macOS prompts privately for the value:

    ```zsh
    /usr/bin/security add-generic-password \
      -a 'cloud-city-brevo-qualification' \
      -s 'com.cloudcity.brevo.qualification' \
      -l 'Cloud City isolated DOI qualification' \
      -w
    ```

    Do not use `-A`, `-p`, a password argument, or an update flag. Tell Codex
    only `stored` after the command succeeds; never provide the key.

3. Codex verifies the named Keychain item exists without reading its password.
   If the metadata-only lookup fails, stop and preserve the item for explicit
   remediation.
4. Start the runner and answer its first `surface_separation=` prompt only
   after confirming that no key-creation page is agent-observed. Any answer
   other than `pass` stops before any authenticated request. Supply the alias
   and synthetic first/last-name values to the runner's hidden prompts; the
   alias is never returned in evidence. Continuation mode asks only for the
   alias because it cannot issue another DOI request.
5. The existing Keychain provider retrieves the key through
   `/usr/bin/security` inside the trusted process. The runner keeps only an
   opaque credential handle and in-memory transport access, sends only the
   fixed allowlisted requests below, and never prints the key.
6. Before the first DOI request, the runner performs the authenticated list,
   template, and recipient collision checks. A successful setup requires list
   #9 to be empty, template #9 to be an active DOI template, and the alias
   lookup to return a clear 404. This is the required ordering; no DOI request
   occurs before all three checks pass.

The runner has a hard cumulative budget of exactly ten API attempts and no
retry or fallback path. In continuation mode the first five attempts are
immutable prior evidence and only attempts 6–10 can run:

| Attempt | Operation                                   | Required result                                                          |
| ------: | ------------------------------------------- | ------------------------------------------------------------------------ |
|       1 | `GET /v3/contacts/lists/9`                  | list id 9, `dynamicList=false`, zero subscribers                         |
|       2 | `GET /v3/smtp/templates/9`                  | template id 9, active DOI template                                       |
|       3 | `GET /v3/contacts/{encoded-alias}`          | 404, no existing contact                                                 |
|       4 | `POST /v3/contacts/doubleOptInConfirmation` | 201, first DOI accepted                                                  |
|       5 | same DOI POST                               | 201, second DOI accepted; 204 is `accepted_pending`                      |
|       6 | contact readback                            | 404, still pending before confirmation                                   |
|       7 | contact readback                            | 200; list #9 subscribed, not list-unsubscribed, `emailBlacklisted=false` |
|       8 | contact readback                            | 200; `listUnsubscribed` contains #9                                      |
|       9 | contact readback                            | 200; `listUnsubscribed` still contains #9                                |
|      10 | `GET /v3/contacts/lists/9`                  | list id 9, final state captured                                          |

HTTP 204 is never final request success or consent evidence. It is represented
as `accepted_pending` and the runner proceeds only to corroborating attempt 6
and the existing human/provider evidence gates. The runner permits only these
paths, methods, a five-second timeout, no
redirects, and an in-memory credential handle. It classifies authentication,
authorization, transport, timeout, TLS, HTTP, budget, and unexpected-response
failures without printing response bodies. On a response-driven stop, it also
retains only the HTTP status, a bounded provider error-code token, and a
bounded denied-resource name parsed from the documented access-denied message.
Malformed or unsafe values become `unknown`; no response body is returned in
the evidence or printed. It prints only the allowlisted fields below.

## Two-link and human checkpoints

The two DOI requests produce the two expected messages. Keep both links
private; never copy or return their values. The link budget is exactly two
interactions total:

1. **Interaction 1:** after attempt 6, verify that two distinct pending links
   exist, then confirm only the selected newer/current link once. Record
   `distinct_pending_links=yes` and `initial_confirmation=confirmed` only when
   that is true.
2. After attempt 7, use authoritative provider-side evidence to establish
   `subscription_readback=eligible`.
3. Send exactly one ordinary isolated campaign and record
   `campaign=sent`. Use the native unsubscribe once and verify
   `withdrawal_readback=blocked` using provider-side suppression/eligibility
   evidence.
4. **Interaction 2 and final link interaction:** click the previously unused
   older link once. Do not click any other link. Record
   `older_link_interaction=preserved_block` only if the authoritative
   post-interaction evidence still shows withdrawal/suppression and ineligible
   state. If it restores eligibility or the state is ambiguous, stop and report
   `restored_eligibility` or `unknown`.

The confirmation page or HTTP response is presentation evidence only. It is not
proof of consent, subscription, suppression, or eligibility. For attempts 7–9,
the runner requires the provider contact response to contain typed
`listIds`, `listUnsubscribed`, and `emailBlacklisted` fields. It accepts
eligibility only when list #9 is subscribed, not list-unsubscribed, and not
email-blacklisted; it accepts withdrawal continuity only when
`listUnsubscribed` contains #9. The provider-side contact/list fields and the
human mailbox checkpoints are both required for the decision.

## Stop and cleanup rules

Stop immediately, without retrying or repairing, for a non-empty list, alias
collision, non-distinct or unexpected message, missing/duplicate link,
unexpected provider state, failed checkpoint, request-budget exhaustion,
unexpected HTTP/transport/TLS/timeout result, exposed secret, or any inability
to keep the private surfaces separate.

On every termination path after Keychain retrieval:

1. stop the runner;
2. invoke the cleanup checkpoint and deactivate the temporary key in the
   provider session;
3. verify the provider row reads `Deactivated`;
4. only after that verification, delete the exact named Keychain item and
   verify that a metadata-only lookup returns not-found; and
5. verify no secret-bearing process, file, history entry, transcript, or log
   remains in the execution environment.

If deactivation or Keychain cleanup cannot be verified, the result is
`SECURITY_FAILURE`, regardless of any preceding provider response. If the
provider cannot retrieve the Keychain item, stop with
`credential_provider_unavailable` and preserve the item for explicit
remediation; do not guess its state. Do not generate a replacement key, repeat
T, repeat R, delete a contact/list, reset/unblock a contact, migrate an
audience, or activate Brevo.

## Sanitized evidence handoff

Return only these fields and values; never return a secret, alias, name, email
body, link, URL with a token, response body, or raw provider export:

```text
outcome=PASS|FAIL|INCONCLUSIVE|SECURITY_FAILURE
stop_reason=none|surface_separation|list_not_empty|recipient_collision|authentication|authorization|transport|timeout|tls|unexpected_http|budget_exhausted|pending_state_unavailable|distinct_links_unavailable|confirmation_unavailable|subscription_ineligible|campaign_not_sent|withdrawal_not_blocked|older_link_restored_eligibility|older_link_unknown|cleanup_unverified|unexpected
request_count=0..10
surface_separation=pass|fail|not_run
list9_baseline=empty|not_empty|unknown|not_run
recipient_collision=clear|collision|unknown|not_run
receiver=accepted|rejected|not_run
doi_request_1=accepted|accepted_pending|rejected|ambiguous|transport|timeout|tls|auth|authorization|unexpected|not_run
doi_request_2=accepted|accepted_pending|rejected|ambiguous|transport|timeout|tls|auth|authorization|unexpected|not_run
distinct_pending_links=yes|no|unknown|not_run
initial_confirmation=confirmed|not_confirmed|unknown|not_run
subscription_readback=eligible|ineligible|unknown|not_run
campaign=sent|not_sent|unknown|not_run
withdrawal_readback=blocked|not_blocked|unknown|not_run
older_link_interaction=preserved_block|restored_eligibility|unknown|not_run
cleanup=deactivated_verified|deactivation_unverified|failed|not_applicable
keychain_cleanup=removed_verified|retained|failed|not_applicable
diagnostic_http_status=number|not_run
diagnostic_provider_error_code=allowlisted-token|unknown|not_run
diagnostic_denied_resource=allowlisted-resource-name|unknown|not_run
```

The synthetic tests exercise the runner's success, continuation, collision, budget,
redaction, provider-diagnostic allowlisting, unexpected-response shape,
cleanup-failure, Keychain-provider and exact-Keychain-cleanup paths. They
verify control flow and output sanitization only; they do not establish live
Brevo behavior, real mailbox delivery, provider semantics, or Founder session
isolation. This handoff does not extend the previously accepted bounded T
evidence. Any additional native T continuation remains separately authorized
and would produce additional evidence only after an action-time run.
