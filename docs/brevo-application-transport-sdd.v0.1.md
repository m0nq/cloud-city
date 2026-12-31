# Application Brevo transport SDD v0.1

Status: preserved Loop 1 proposal. This document is the historical baseline
for v0.2; it is not production or native-qualification authorization.

## Decision

Complete the existing application provider seam with one production-intended,
server-side Brevo transport. The public action remains MailerLite-first: an
absent `CC_SIGNUP_PROVIDER` selects MailerLite, and Brevo is selected only by an
explicit server-side `CC_SIGNUP_PROVIDER=brevo` value.

The action passes the runtime server `fetch` implementation to the existing
`createNewsletterSignupProvider` factory. The Brevo adapter remains the single
dispatch boundary and uses the native DOI endpoint. No SDK, new route,
qualification-only provider, dual submission, fallback, retry, or approval
framework is introduced.

## Preserved behavior

- MailerLite remains the authoritative production provider.
- Brevo remains inactive until separate Founder acceptance.
- Brevo credentials remain server-only and are never serialized to client code,
  logs, Git, or evidence.
- The exact DOI list, template, endpoint, redirect, headers, timeout, status
  classification, validation, confirmation semantics, privacy decisions, and
  analytics decisions remain those already accepted by the application.
- First name is optional and is sent only as `FIRSTNAME`; legacy last-name input
  is ignored and never mapped.
- Missing, malformed, unsupported, or incompatible configuration fails closed.
- Ambiguous outcomes are surfaced without automatic retry or provider fallback.

## Qualification boundary

Automated tests use fictional values and injected fetch mocks. The application
action must not obtain a live fetch transport while `NODE_ENV=test`, so a
fictional Brevo configuration cannot accidentally reach Brevo. Ordinary local
browser QA continues to use the existing loopback MailerLite fixture. Native
Brevo qualification, delivery, confirmation, readback, cleanup, credential
provisioning, and production activation remain separate human-gated work.

## Configuration names

The server-side configuration contract is:

- `CC_SIGNUP_PROVIDER` (optional; omit for MailerLite, use `brevo` only when
  separately authorized)
- `CC_BREVO_API_KEY`
- `CC_BREVO_SIGNUP_LIST_ID`
- `CC_BREVO_DOI_TEMPLATE_ID`
- `CC_BREVO_DOI_REDIRECT_URL`

The redirect is the independently approved HTTPS confirmation destination. No
configuration values are stored in this specification.

## Acceptance baseline

Implementation acceptance requires the actual server action to exercise the
existing adapter with the exact native request contract, while preserving the
existing MailerLite and failure behavior. It does not establish native delivery,
rendering, effective headers, confirmation, contact-state readback, cleanup, or
production readiness.
