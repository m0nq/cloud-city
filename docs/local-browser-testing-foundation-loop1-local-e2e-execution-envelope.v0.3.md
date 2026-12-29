# Local browser-testing foundation Loop 1 — Local E2E execution envelope v0.3

Status: authorized bounded corrective Loop 2 increment
Owner boundary: browser-testing foundation; relationship-experience feature behavior; signup/footer accessibility remediation

## Authorized scope

Continue in `/Users/archimedes/Projects/cloud-city/mw-browser-testing-foundation-playwright-foundation` on `mw/browser-testing-foundation`, from candidate `77151fe9a111fba58844b4f56c47b1f9e2626cf9`. Preserve the relationship-experience worktree, main, unrelated worktrees and accepted creative direction.

Authorized changes are limited to Playwright configuration, browser tests, loopback fixtures, runner/diagnostic scripts, generated-artifact handling, relevant typecheck configuration/package scripts and these v0.3 documents. One additional local corrective commit is authorized after review and gates. Do not modify application source, redesign relationship-experience, change dependencies or the lockfile, alter CI/CD, shell/Git configuration, history, external accounts or production systems.

## Runtime prerequisites

```sh
export PATH=/Users/archimedes/.nvm/versions/node/v24.14.1/bin:$PATH
export COREPACK_HOME=/Users/archimedes/.cache/node/corepack
node --version                 # v24.14.1
corepack pnpm --version        # 11.9.0
```

The existing frozen installation and local Chromium must be available. No `.env*` file is copied or printed. No real provider or analytics variable is passed to the preview.

## Default lifecycle

```sh
cd /Users/archimedes/Projects/cloud-city/mw-browser-testing-foundation-playwright-foundation
export PATH=/Users/archimedes/.nvm/versions/node/v24.14.1/bin:$PATH
export COREPACK_HOME=/Users/archimedes/.cache/node/corepack
corepack pnpm install --frozen-lockfile
corepack pnpm e2e:playwright
```

The command starts only the loopback fixture and a fresh production preview. It builds the checked-out candidate, serves it at `http://127.0.0.1:3417`, waits for readiness, runs Chromium with service workers blocked and aborts non-loopback browser traffic. The fixture is at `http://127.0.0.1:4318`. Playwright sends SIGTERM to the named servers and the state-specific test previews, with bounded escalation only for those child processes. It does not reuse stale servers.

The optional debugging path is explicit:

```sh
CC_E2E_MODE=development corepack pnpm e2e:playwright:dev
```

This path is not the acceptance default because `next dev` previously caused watcher pressure and transient generated `AGENTS.md` content. The recognized Next-managed block is removed only by the guarded teardown script; unrelated Founder-authored `AGENTS.md` content is preserved.

## Test sequence and evidence

Run the following without retries concealing a failure:

```sh
corepack pnpm typecheck
corepack pnpm lint
corepack pnpm test:runInBand
corepack pnpm build
corepack pnpm e2e:playwright
corepack pnpm e2e:playwright
```

Record the exact candidate SHA, Node/pnpm/Playwright/Chromium versions, each command’s terminal result and duration, browser diagnostics, axe attachments, network outcomes, generated-file state and final `git status --short --branch`. Review failures before any repeat. Do not rerun a denied native operation indefinitely.

The suite must demonstrate:

- production build/start provenance and clean teardown;
- type generation without the `.next/dev` route-type collision;
- whole-page axe scans in collapsed and expanded states, with individually attributed inherited signup-footer-accessibility-remediation findings;
- responsive widths 1440×900, 1024×900, 390×844 and 320×568;
- keyboard activation, visible focus and disclosure value persistence;
- touch/no-hover activation;
- rapid pointer re-entry/exit and Original 01 motion, reduced-motion and forced-colors contracts;
- distinct synthetic empty, populated, delayed-to-populated and failed event states, with the transient loading skeleton retained as existing EventsList Jest coverage because the production dynamic client boundary does not guarantee that frame is observable after navigation;
- console/page/request diagnostics and a synthetic external request observed as attempted and aborted without response or navigation.

## Safe network and fixture envelope

Only loopback WordPress data is used. The browser route guard provides client-side evidence of attempted/intercepted/aborted requests. It is not server-side isolation. No valid signup is submitted. A future valid-submit browser test requires a separately approved disposable server-side provider stub or denied outbound egress, plus a new execution decision.

The test does not authenticate to Partiful, follow accounts, enter personal information, send analytics, access production credentials or mutate production data. Synthetic ticket links and external navigation targets are not opened.

## Typecheck recovery procedure

Run:

```sh
corepack pnpm typegen
corepack pnpm exec tsc --project tsconfig.typecheck.json --noEmit --pretty false
```

The supported `next typegen` step refreshes route declarations. The dedicated config includes `.next/types` and excludes `.next/dev` so the generated production route union is not merged with the development `never` union. Do not edit `.next/types/validator.ts`, suppress diagnostics, weaken route typing or upgrade Next.

## Stop conditions

Stop and return an exact-candidate native handoff if:

- Node 24.14.1, Corepack pnpm 11.9.0 or the installed Chromium cannot be used;
- the production build is not the checked-out candidate or readiness is not deterministic;
- any valid provider, analytics, Partiful authentication or production data path is reached;
- a browser request completes externally, a test opens an external navigation, or a fixture contacts production;
- a failure requires changing application source, dependencies, lockfile, CI, shell/Git controls or machine-wide permissions;
- Chromium launch is denied after the scoped diagnosis and one bounded repair.

Native zoom, VoiceOver, physical devices, animated-background contrast, provider delivery, broader browser coverage and later CI/CD integration remain explicit limitations, not passes.

## Review and disposition

The corrected local candidate is for targeted fresh Loop 3 review. Independent review must inspect the exact SHA, diff, attached axe/diagnostic evidence, process cleanup and worktree cleanliness. Founder/Design/Marketing acceptance, merge, push, deployment and release authority remain separate decisions.
