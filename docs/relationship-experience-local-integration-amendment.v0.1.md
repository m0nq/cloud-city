# Relationship experience / browser-testing foundation Local Integration Amendment v0.1

Status: Founder-authorized bounded local integration candidate.

## Controlling scope

This amendment combines reviewed relationship-experience candidate
`d682d0c5aabb266b61f5beef11f18ab153558d65` with reviewed browser-testing-foundation foundation
`428b5b37f7ad552215e8a52b8c78af7685a81585` on the local integration branch
`mw/relationship-experience-integration`. It does not authorize main integration, push,
deployment, production mutation, provider submission, or release approval.

## Events acceptance reconciliation

SDD v0.7 controls the combined candidate's Events behavior. Its explicit parity
decision restores verified-main Events behavior except for the approved sentence
`Sign up to get the latest.` and the preserved `☝🏽` relative `/#sign-up` link.

That later parity decision supersedes `RELATIONSHIP-V03-EVT-01` only where the earlier
criterion required exact-once diagnostic logging. The duplicate render-time
`console.error` remains inherited from verified main and is not changed in this
increment. Visitor-facing loading, empty, populated, failed, filtering, partial
data, markup, and styling behavior remain in scope and are tested.

## Browser assertion reconciliation

The combined Playwright suite scopes synthetic event assertions to the Events
section, verifies the exact approved empty copy and relative link, rejects the
removed Events-specific Partiful CTA, and asserts that the empty heading is
absent from populated content. The relationship suite verifies the exact
Partiful destination, final supporting copy, and distinction from the internal
signup destination.

## Retained limitations and ownership

Animated-background contrast remains explicitly deferred to the future website
redesign and is not represented as WCAG conformance. signup-footer-accessibility-remediation retains ownership
of inherited footer accessible-name findings and remaining signup accessibility
responsibilities. GraphQL `errors`-array handling remains an inherited
observation in the existing WordPress action and is not remediated here.

Synthetic browser states use loopback fixtures and restricted runtime
variables. Actual read-only WordPress evidence remains separate from fixture
evidence. No valid provider submission, intentional analytics transmission,
Partiful authentication/following, privileged CMS access, or production action
is part of this candidate.
