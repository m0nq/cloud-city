# Application Brevo transport SDD v0.2

Status: Founder-accepted implementation specification. This records the Loop 2
architecture and refinement acceptance in the current commission. It does not
authorize Brevo production activation, native qualification, credential
creation, provider administration, sends, contact mutation, deployment, or
Gate C movement. v0.1 is preserved at
`docs/brevo-application-transport-sdd.v0.1.md`.

## 1. Decision and scope

The selected architecture is one production-intended server-side transport
through the existing provider factory:

```ts
createNewsletterSignupProvider({ fetchImpl: fetch })
```

The server action supplies the runtime fetch only outside automated test mode.
When `NODE_ENV=test`, it passes no fetch implementation and therefore fails
closed for Brevo even if fictional Brevo configuration is present. This is the
smallest sufficient implementation of the accepted application boundary.

The alternatives are rejected for this loop:

- A qualification-only transport would not establish application readiness.
- Direct provider operations would not exercise the public application path.
- A new SDK, route, feature flag, approval service, dual-write path, or
  qualification executor would add complexity without closing the missing
  application capability.

MailerLite remains the default and authoritative production provider. Brevo
remains inactive in production until separate Founder acceptance.

## 2. Source and runtime contract

Authoritative base revision:

`136256f53e2cb65ea7845a73c4c0a22cc9caef0c`

Relevant implementation sources:

- `src/utils/api/mailer-actions.ts`
- `src/utils/api/newsletter-signup-provider.ts`
- `__tests__/utils/api/mailer-actions.test.ts`

Server-side configuration names, with no values committed here:

- `CC_SIGNUP_PROVIDER`: absent or `mailerlite` selects MailerLite; explicit
  `brevo` selects Brevo. Configuration is not operational authorization.
- `CC_BREVO_API_KEY`: server-only Brevo API credential.
- `CC_BREVO_SIGNUP_LIST_ID`: positive integer destination list ID.
- `CC_BREVO_DOI_TEMPLATE_ID`: positive integer DOI template ID.
- `CC_BREVO_DOI_REDIRECT_URL`: must exactly equal the approved HTTPS
  confirmation URL enforced by the adapter.

Next.js loads server environment values using its normal dotenv precedence. A
local `.env.local` is preferred; real values must stay in ignored private files
or the separately approved deployment secret mechanism. No `NEXT_PUBLIC_*`
alias, client configuration, browser storage, command-line credential, or
logged configuration is supported.

## 3. Exact application transport

For explicit Brevo selection, the application sends one request per accepted
form submission to:

`POST https://api.brevo.com/v3/contacts/doubleOptinConfirmation`

The request uses server-side `api-key` authentication, JSON content negotiation,
`redirect: 'error'`, `cache: 'no-store'`, and the existing five-second timeout.
The payload is exactly:

- `email`: normalized submitted email;
- `includeListIds`: the configured list ID;
- `templateId`: the configured DOI template ID;
- `redirectionUrl`: the exact approved confirmation URL; and
- `attributes.FIRSTNAME`: only when the optional first name is non-empty.

No last-name attribute is sent. `201` is the only success status. Other 2xx,
3xx, `429`, server errors, aborts, timeouts, and transport failures remain
ambiguous and return the existing neutral unknown outcome. Other provider
rejections return the existing generic failure. The application performs no
automatic retry, silent fallback, or dual submission.

Existing server validation, honeypot handling, concurrent-submit behavior,
confirmation copy, privacy behavior, and analytics decisions remain unchanged.

## 4. Accepted requirements and acceptance criteria

The following accepted refinements are traceable without changing their scope:

- `L1-APP-02`: evidence must exercise the newly enabled Brevo application path,
  not only the adapter in isolation.
- `L1-SEC-03`: automated tests with populated fictional Brevo values must not
  obtain a live provider transport or make an external request.
- `L1-AUTH-01`: configuration selects behavior but never supplies operational
  authorization.
- `L1-NATIVE-02`: native execution remains a supervised, exact-batch,
  operation-count-limited procedure.
- `L1-REC-01`: ambiguous native outcomes require provider reconciliation before
  any decision; blind retry is prohibited.
- `L1-CRED-01`: credential provisioning and containment use a supported private
  mechanism, with removal and revocation after the authorized window.
- `L1-EVID-01`: accepted List #10 and Template #12 decisions are reused, but
  current applicability, purpose, sender/domain, privacy, tracking, retention,
  and isolation evidence must be fresh before native execution.

| Criterion | Local implementation acceptance | Native evidence intentionally separate |
| --- | --- | --- |
| Default behavior | Missing selector constructs MailerLite and never dispatches Brevo. | Current production provider readback and MailerLite authority remain separate. |
| Explicit valid configuration | Server action reaches the existing Brevo adapter with fictional values and a mocked fetch in non-test process mode. | Real credential, current list/template, sender, domain, and provider binding. |
| Invalid configuration | Missing, malformed, unsupported, or incompatible values fail before dispatch. | Provider-side configuration verification. |
| Request contract | Exact endpoint, method, headers, timeout, redirect policy, payload, named/nameless mapping, and no last name are asserted. | Native request receipt and DOI rendering. |
| Outcome policy | `201`, unexpected success, redirects, `429`, 5xx, timeout, abort, and transport error behavior are asserted with one call only. | Provider readback and reconciliation after any uncertain native outcome. |
| Application behavior | Existing validation, confirmation, privacy, analytics, MailerLite, and concurrent-submit tests remain green. | Effective production settings and user-visible delivery/confirmation. |
| Isolation | Test mode passes no fetch; fictional Brevo tests assert zero external calls; no credential is read or logged. | Native credential containment, revocation, and cleanup evidence. |
| Qualification readiness | Loopback local procedure and exact-batch runbook are documented. | Supervised native submission, delivery, confirmation, contact readback, and cleanup. |

## 5. Test and environment isolation

The proportionate local evidence set is:

1. Provider unit tests with an explicitly injected fictional transport prove the
   request contract and all status/error branches.
2. Server-action integration tests prove default MailerLite behavior, explicit
   Brevo wiring in a non-test application runtime, malformed configuration, and
   test-mode fail-closed behavior.
3. The server-action module runs as a Node/Jest process under the pinned project
   runtime with mocked `global.fetch`; the test asserts the URL and request
   init. This proves application wiring without provider network access, but is
   not a full Next production-process test.
4. Ordinary browser tests use the existing loopback MailerLite fixture only. A
   rendered production-process regression uses malformed Brevo configuration so
   validation fails before any provider dispatch. It does not use valid Brevo
   configuration. The public action’s `NODE_ENV=test` guard remains a negative
   safety control if fictional Brevo values are accidentally populated in Jest.

No package-manager offline setting is treated as provider-network isolation.
No real credential, provider request, mailbox, delivery, or contact mutation is
used. The hard-coded native endpoint is not overridden by an environment value.
If a future browser-process test needs to exercise valid Brevo wiring with a
real app server, it must use an already supported process-level request
interceptor or an explicitly approved egress-deny boundary; this specification
does not add test infrastructure or authorize live access.

## 6. Credential and permission assessment

The application runtime needs only the logical permission required to invoke the
Brevo DOI contact-creation operation for the selected list and template. It does
not read contacts, enumerate lists, inspect templates, edit senders/domains,
read delivery logs, delete contacts, change blocklists, or administer the
account. Brevo documents the DOI operation as a contacts endpoint authenticated
with the `api-key` header and returns `201 Created`; its current API-key model or
account plan must be checked by the Founder/admin when provisioning because the
provider may not expose endpoint-level narrowing for every credential type.

Administrative verification and cleanup need a separately controlled
capability: readback of the selected list/template and effective sender/domain,
reconciliation of the approved exact batch, and removal or provider-side cleanup
only if separately authorized. Those rights must not be placed in the
application runtime credential merely for convenience. The previously proposed
executor permissions are not inherited by this application path.

Use the supported private provisioning mechanism selected by the Founder/admin.
The key must be injected only into the server-side runtime, never into a client
bundle, shell history, process arguments, logs, test output, Git, or evidence.
Stop the local process, remove the private runtime file/value, and revoke the
credential after the authorized native window. No credential creation,
retrieval, Keychain access, or authenticated permission probe is part of Loop 2.

## 7. Controlled native qualification readiness

Native qualification is not performed by this loop. When separately authorized,
the smallest supervised procedure is:

1. Preserve the original List #10 baseline and obtain fresh evidence that the
   selected list and Template #12 are current, purpose-matching, isolated, and
   bound to the intended sender/domain and configured Reply-To.
2. Confirm current processing/privacy, tracking, retention, collision, and
   automation-isolation evidence. Confirm the exact redirect and the private
   server-only configuration names. Do not treat configuration as authorization.
3. Provision one least-privileged private application credential through the
   supported owner-approved mechanism. Bind the local app to loopback only,
   avoid tunnels and public exposure, start no ordinary synthetic QA in the
   credentialed process, and keep the credential out of arguments and logs.
4. Founder approves a private exact recipient batch and a maximum submission
   count equal to that batch. An operator manually submits one approved
   recipient at a time through the local application, records each attempt in a
   private ledger, stops on any unexpected response, and does not automate or
   parallelize the batch. The application itself is not expanded into a general
   approval system.
5. On timeout, transport failure, redirect, 429, 5xx, or any uncertain result,
   stop and reconcile provider state before deciding whether an authorized
   continuation is possible. Never blindly retry.
6. After the authorized window, read back and reconcile the exact batch, restore
   the original list baseline as required by the approved procedure, stop the
   process, remove local credential material, and revoke it through the supported
   administrative path. Preserve sanitized evidence only.

Pre-send prerequisites are configuration, purpose, privacy, processing,
tracking, retention, sender/domain, collision, freshness, and isolation
evidence. Delivery, effective headers, confirmation, contact-state readback,
and cleanup outcomes are post-send evidence, not circular pre-send gates.

The smallest Founder intervention package is one decision covering: current
List #10 and Template #12 applicability; sender/domain/Reply-To and redirect;
privacy, processing, tracking, retention, and collision posture; exact recipient
batch and count limit; credential scope/provisioning/containment; execution
window; ambiguous-outcome stop/reconciliation; and final cleanup/revocation.

## 8. Unresolved prerequisites and boundaries

Implementation acceptance does not establish native qualification or production
readiness. Remaining prerequisites include current provider-side asset and
sender readback, effective privacy/tracking/retention/processing evidence,
fresh collision and automation-isolation evidence, a private credential
provisioning decision, exact-batch Founder approval, and post-operation
reconciliation/cleanup evidence. MailerLite remains authoritative, Brevo remains
inactive, and Gate C remains HOLD until those separate decisions are accepted.

No replacement executor, dependency or lockfile change, shared runtime change,
provider request, credential operation, mailbox inspection, send, confirmation
interaction, contact mutation, migration, activation, publication, or deployment
is authorized by this SDD.

References: [Brevo Create Contact via DOI](https://developers.brevo.com/reference/create-doi-contact) and [Brevo API key authentication](https://developers.brevo.com/docs/api-key-authentication).
