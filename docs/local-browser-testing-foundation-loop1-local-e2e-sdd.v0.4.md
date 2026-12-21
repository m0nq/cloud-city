# Local browser-testing foundation Loop 1 — Local browser-testing foundation SDD v0.4 amendment

Date: 2026-11-29
Controlling predecessor: [SDD v0.3](./local-browser-testing-foundation-loop1-local-e2e-sdd.v0.3.md)
Historical work-item context: maintained outside the repository

This is a narrow safeguard amendment. All v0.3 scope, ownership and exclusions remain binding. It does not reopen runner selection, relationship-experience creative direction or later CI/CD work.

## Amendments

### Runtime allowlist

The existing restricted child environment now forwards `COREPACK_HOME` only when it is present in the invoking environment. `PATH`, `HOME`, `TMPDIR`, telemetry suppression and the synthetic application variables remain explicit. No broad environment inheritance or `.env*` propagation is introduced. The same conditional forwarding applies to the per-state production preview child.

### Axe evidence retention

Collapsed and expanded scans use the applicable WCAG A/AA tag set:

```text
wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22a, wcag22aa
```

Each scan retains actual `violations`, `incomplete`, `passes` and `inapplicable` results as an attachment, alongside the stable fingerprint summary. The inherited signup-footer-accessibility-remediation Instagram and Facebook footer `link-name` findings remain individually attributed in both relationship states. No region or rule is broadly excluded, and an axe result is not represented as complete WCAG conformance.

The current evidence records one `color-contrast` rule as `incomplete` with serious impact in each state: 6 nodes collapsed and 27 expanded. This is neither a confirmed violation nor a pass; actual rendered contrast review remains open to the responsible design/accessibility owners.

### Diagnostic policy

Each browser test attaches console errors, warnings, page errors and external request outcomes. Unexpected console errors, warnings or page errors fail the test. Expected browser messages are limited to explicitly evidenced blocked external resource failures, the synthetic failed-event HTTP 500, and the known local Next preload warning emitted while the deliberately short-lived delayed-state preview is torn down. The existing server-side `EventsList` catch-block log is documented as a server-log boundary, not silently treated as a browser pass.

### AGENTS.md ownership guard

Production-mode execution does not need tracked-file cleanup. The prior mutating cleanup behavior is removed. A run-start snapshot records only `AGENTS.md` existence, byte size and SHA-256. Teardown compares the file to that snapshot and removes only its own temporary snapshot. Any created, removed, changed, malformed, pre-existing or concurrent file state fails closed without rewriting, resetting or reconstructing `AGENTS.md`. Deterministic unit coverage verifies unchanged recognized content and all changed/created/removed cases.

### Typecheck command

The supported repository typecheck remains:

```sh
corepack pnpm typecheck
```

It runs `next typegen` followed by `tsc --project tsconfig.typecheck.json --noEmit --pretty false`. The generated route validator is not edited and compiler diagnostics are not suppressed.

## Residual limitations

The guard proves tracked-file ownership within one local run; it does not prove protection against an unrelated process that changes and restores the file between observations. Browser interception remains distinct from server-side provider isolation. Native zoom, VoiceOver, physical devices, comprehensive browser coverage, animated-background contrast and valid provider delivery remain separate evidence requirements. No production or CI/CD authority is implied.
