# Website analytics suspension — Loop 1 execution envelope v0.2

Status: Founder-approved bounded development authority

## Repository identity

- Control plane: `/Users/archimedes/Projects/cloud-city`
- Worktree: dedicated approved sibling worktree for this change
- Branch: dedicated approved feature branch for this change
- Base: `main` at `fb7492bf549878987db627e16f3311b0103ff1b2`
- Runtime: Node 26.x through the repository helper
- Package manager: Corepack pnpm 12.26.0 with the repository declaration

## Authorized changes

Application source, focused Jest tests, the bounded Playwright browser slice,
the existing test configuration needed to select blank/populated synthetic
measurement IDs, the existing CI invocation needed to enforce that browser
slice, and these two versioned documents are in scope.

No package manifest, lockfile, dependency, deployment setting, provider
account, credential, production configuration, privacy policy, or external
analytics setting may change.

## Network and data boundary

- Use loopback fixture services and controlled synthetic values only.
- Abort or avoid external browser requests and outbound links.
- Use no real subscriber, provider credential, confirmation credential, or
  production account.
- Do not submit to MailerLite, Brevo, GA4, Vercel, or any other external
  provider.

## Development loop

1. Verify worktree identity, clean starting state, AGENTS.md, helper contract,
   pinned runtime, and baseline SHA.
2. Establish a focused failing expectation for suspended initialization/event
   behavior.
3. Apply the smallest source guard.
4. Run focused tests, browser interception, and relevant regression gates.
5. Repair only in-scope failures and rerun affected checks.
6. Review the final diff and `git diff --check`.
7. Commit the scoped change with no assistant authorship metadata.
8. Run post-commit verification, recheck exact ancestry and branch identity,
   then perform one normal non-force push to the named feature branch.
9. Maintain one PR, obtain fresh independent read-only review, address valid
   blockers, and require exact-SHA CI before review readiness.

## Required commands

```sh
corepack pnpm test:runInBand --runTestsByPath \
  __tests__/components/signup/call-to-action-form.test.tsx \
  __tests__/components/signup/call-to-action-form.production.test.tsx
corepack pnpm exec playwright test e2e/analytics-suspension.spec.ts
GA4_MEASUREMENT_ID=G-SYNTHETIC \
  corepack pnpm exec playwright test e2e/analytics-suspension.spec.ts
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm test:runInBand
corepack pnpm build
corepack pnpm test:e2e
git diff --check
```

The browser slice must leave no successful third-party collection request and
must report its synthetic request interception evidence. Existing unrelated
qualification tests and artifacts remain unchanged.

## Authority boundaries

Local implementation, tests, repair, commit, normal feature-branch push, PR
maintenance, and independent review are authorized within this envelope.

Human authority remains required for merge, release, deployment, production
configuration, rollback, analytics reactivation, provider activation, real
subscriber access, sends, MailerLite retirement, Privacy Policy publication,
and Gate C movement. The CirquiTree negative control remains required for any
future release verification; its previous release-specific exception is not a
standing waiver.
