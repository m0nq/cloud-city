# Spec-driven development

Cloud City uses a tiered, evidence-oriented SDD workflow. The goal is to make
intent, boundaries, verification, and handoff discoverable to both people and
agents without making every change produce the same ceremony.

## Start with the smallest appropriate lane

| Lane | Use when | Durable packet |
| --- | --- | --- |
| `tiny` | A local, unambiguous edit has no material behavior or interface impact. | None required. Record the check in the PR or handoff. |
| `bug` | Existing behavior is wrong and the expected behavior is bounded. | Use the spec packet when the fix crosses a shared boundary or needs handoff. |
| `standard` | A feature or change affects user behavior, shared contracts, or more than one surface. | One spec packet under `docs/specs/`. |
| `governed` | The change has approval, safety, operational, privacy, or Agent Builder governance implications. | One spec packet plus explicit authority and evidence sections. |

Do not create a packet merely because a change is non-trivial. Create one when
it improves review, coordination, resumption, or traceability, or when the
repository's governance requires it. A packet is a durable source of truth;
the issue and PR should link to it rather than duplicate it.

## The spec packet

Copy [`docs/templates/spec-packet.md`](../templates/spec-packet.md) to
`docs/specs/<semantic-slug>.md`. Use a stable domain name, not an issue number
or other work-item identifier. Keep the packet in one file until splitting it
would materially improve parallel work, review, or handoff.

Required frontmatter:

```yaml
---
title: Describe the enduring change
lane: standard
status: draft
owner: Name or team
---
```

Required sections for every packet:

- `Intent`
- `Non-goals`
- `Requirements`
- `Validation`
- `State and ownership`

Standard and governed packets also include `Constraints and decisions`.
Governed packets additionally include `Approval and authority` and
`Evidence and boundaries`.

Each requirement uses a stable identifier and an observable acceptance line:

```markdown
### REQ-001 — The change remains keyboard accessible

Acceptance: Keyboard users can reach and operate the changed control without
pointer input.
```

The `Validation` section maps every requirement to an actual check, fixture,
review, or explicit human decision. Evidence does not grant approval, release,
production, rollback, or final-acceptance authority.

## Lifecycle and handoff

Use the smallest truthful state:

`draft → ready → implementing → verifying → reviewable → accepted → released`

The state is descriptive, not an approval shortcut. Keep implementation,
integration, verification, product acceptance, release, and external handoff
distinct. At every handoff, report:

- intent and scope
- current status and owner
- decisions and assumptions
- checks and evidence
- blockers or unresolved questions
- next action

When a task is interrupted or compacted, the packet, PR, or local handoff
should be sufficient to resume without relying on hidden chat context.

## Deterministic check

Run the checker for a packet:

```sh
corepack pnpm spec:check -- docs/specs/example.md
```

With no path, the command checks every active Markdown packet directly under
`docs/specs/` (excluding its README). CI uses this mode, so a repository with
no active packets passes cleanly while every committed packet remains checked.

For a tiny change, make the no-ceremony decision explicit:

```sh
corepack pnpm spec:check -- --lane tiny
```

The checker validates frontmatter, lane/status values, required sections,
unique requirement identifiers, acceptance lines, and requirement-to-validation
traceability. It intentionally does not judge prose quality or substitute for
human review.

## Review and release boundaries

Reviewers should ask:

1. Does the implementation satisfy the packet's requirements and non-goals?
2. Does each requirement have evidence, and is the evidence current?
3. Are compatibility, security, accessibility, operational, and recovery risks
   addressed at the right boundary?
4. Are any approvals or external decisions still human-owned?

For Agent Builder work, preserve the repository's synthetic-only,
human-reviewed, approval-gated, non-operational posture unless a separate
approved readiness or execution gate changes it.

## Historical artifacts and evolution

Existing decision records, execution envelopes, and Agent Builder artifacts are
historical or governed sources and should not be rewritten into this format.
New work should link to them when relevant and record any current decision in
the new packet. If the same guidance appears in multiple places, consolidate
the durable rule and leave a short pointer at the old location.
