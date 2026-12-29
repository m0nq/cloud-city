# Local browser-testing foundation Loop 1 — Local E2E execution envelope v0.4 amendment

Status: authorized narrow safeguard increment
Controlling predecessor: [execution envelope v0.3](./local-browser-testing-foundation-loop1-local-e2e-execution-envelope.v0.3.md)

Only the following changes are authorized; all v0.3 boundaries remain in force:

- Forward the invoking `COREPACK_HOME` value conditionally through the existing explicit child-runtime allowlist.
- Retain full axe result evidence for collapsed and expanded scans using `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22a` and `wcag22aa`.
- Fail on unexpected browser console errors, warnings and page errors while documenting and asserting only the synthetic/blocked messages and known delayed-preview preload warning demonstrated by the test.
- Remove mutating `AGENTS.md` cleanup. Snapshot file existence, size and SHA-256 before the run; fail safely if the file changes; remove only the guard’s own temporary snapshot after an unchanged run.
- Add deterministic guard unit coverage and preserve the existing supported typecheck command.

## Required gates

```sh
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm test:runInBand
corepack pnpm build
corepack pnpm test:e2e
```

The production-mode Playwright suite remains the default through the generic `test:e2e` command, which discovers the configured repository E2E suite. `test:e2e:ui` is an interactive developer-only variant using the same Playwright configuration and lifecycle. Existing installed dependencies and browser binaries are reused. No dependency, lockfile, application-source, CI, shell, Git, `AGENTS.md` policy, account, provider, analytics or production changes are authorized.

## Safe-stop conditions

Stop if `COREPACK_HOME` cannot be forwarded without widening the allowlist, axe output cannot be retained without suppressing findings, an unexpected diagnostic cannot be classified from evidence, `AGENTS.md` changes during a run, or any verification requires external credentials, valid provider submission, new dependency, machine-wide permission or production mutation.

Return the exact base and head SHAs, staged scope, retained axe evidence, diagnostic classification, guard result, gate results, worktree status and remaining limitations for targeted independent verification. No integration or release approval is implied.
