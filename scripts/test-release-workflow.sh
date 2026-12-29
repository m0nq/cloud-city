#!/usr/bin/env bash

set -euo pipefail

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
workflow="${script_dir}/../.github/workflows/gh-actions.yml"

fail() {
    printf 'release workflow contract failed: %s\n' "$1" >&2
    exit 1
}

test -f "${workflow}" || fail 'workflow file is missing'

job_block() {
    local job_name="$1"
    local start_line
    local next_line
    local last_line

    start_line="$(grep -n "^    ${job_name}:" "${workflow}" | cut -d: -f1)"
    test -n "${start_line}" || fail "${job_name} job is missing"
    last_line="$(wc -l < "${workflow}")"
    next_line="$(awk -v start="${start_line}" 'NR > start && /^    [[:alnum:]_]+:/ { print NR; exit }' "${workflow}")"
    if [[ -z "${next_line}" ]]; then
        next_line=$((last_line + 1))
    fi
    sed -n "${start_line},$((next_line - 1))p" "${workflow}"
}

verify_line="$(grep -n '^    verify:' "${workflow}" | cut -d: -f1)"
deploy_line="$(grep -n '^    deploy:' "${workflow}" | cut -d: -f1)"
smoke_line="$(grep -n '^    public_smoke:' "${workflow}" | cut -d: -f1)"
test -n "${verify_line}" || fail 'required verify job is missing'
test -n "${deploy_line}" || fail 'deploy job is missing'
test -n "${smoke_line}" || fail 'production verification job is missing'
(( verify_line < deploy_line && deploy_line < smoke_line )) || fail 'release jobs are not ordered verify -> deploy -> public_smoke'

verify_job="$(job_block verify)"
deploy_job="$(job_block deploy)"
smoke_job="$(job_block public_smoke)"

grep -Fq 'push:' "${workflow}" || fail 'push trigger is missing'
grep -Fq "tags-ignore: ['**']" "${workflow}" || fail 'tag pushes are not excluded'
grep -Fq "group: \${{ github.ref == 'refs/heads/main' && 'production-release'" "${workflow}" || fail 'main release concurrency group is missing'
grep -Fq "format('candidate-verify-{0}', github.sha)" "${workflow}" || fail 'feature concurrency is not scoped to the pushed SHA'
grep -Fq 'queue: max' "${workflow}" || fail 'main release queue is not native and bounded'
if grep -Fq 'cancel-in-progress:' "${workflow}"; then
    fail 'queue: max must not be combined with cancel-in-progress'
fi
grep -Fq 'needs: verify' <<<"${deploy_job}" || fail 'deploy does not depend on verify'
grep -Fq 'needs: deploy' <<<"${smoke_job}" || fail 'public smoke does not depend on deploy'
grep -Fq "if: github.ref == 'refs/heads/main'" <<<"${deploy_job}" || fail 'deploy is not main-only'
grep -Fq 'runs-on: ubuntu-26.04' <<<"${verify_job}" || fail 'verify is not pinned to the explicit Ubuntu 26.04 release label'
grep -Fq 'runs-on: ubuntu-26.04' <<<"${deploy_job}" || fail 'deploy is not pinned to the explicit Ubuntu 26.04 release label'
grep -Fq 'runs-on: ubuntu-26.04' <<<"${smoke_job}" || fail 'public smoke is not pinned to the explicit Ubuntu 26.04 release label'
grep -Fc 'git ls-remote --heads origin main' <<<"${deploy_job}" | grep -Eq '^[2-9][0-9]*$' || fail 'deploy lacks repeated current-main stale-release checks'
grep -Fq 'VERCEL_AUTOMATION_BYPASS_SECRET' <<<"${deploy_job}" || fail 'explicit deployment-protection fallback is missing'

grep -Fq 'EXPECTED_SHA: ${{ github.sha }}' <<<"${verify_job}" || fail 'verify is not bound to the pushed SHA'
if grep -Fq 'secrets.' <<<"${verify_job}"; then
    fail 'verify must remain credential-free'
fi
test "$(grep -Fc 'uses: actions/checkout@' <<<"${deploy_job}")" -eq 1 || fail 'deploy must have one exact-revision checkout'
test "$(grep -Fc 'uses: actions/checkout@' <<<"${smoke_job}")" -eq 1 || fail 'public smoke must have one exact-revision checkout'
if grep -Eq '^        if:' <<<"${smoke_job}"; then
    fail 'public smoke must not have a job-level condition that can false-green a successful deploy'
fi
if grep -Eq 'secrets\.|environment:' <<<"${smoke_job}"; then
    fail 'public smoke must remain credential-free and outside the privileged environment'
fi
grep -Fq 'corepack pnpm exec playwright test --config=playwright.production.config.ts' <<<"${smoke_job}" || fail 'public browser smoke command is missing'
grep -Fq 'assert-playwright-report.mjs' <<<"${smoke_job}" || fail 'public smoke report assertion is missing'
grep -Fq 'Verify public release identity is still eligible' <<<"${smoke_job}" || fail 'public smoke release identity guard is missing'
grep -Fq 'git ls-remote --heads origin main' <<<"${smoke_job}" || fail 'public smoke current-main eligibility check is missing'
grep -Fq 'needs.deploy.outputs.release_sha' <<<"${smoke_job}" || fail 'public smoke is not bound to the deployed release SHA'

test "$(grep -Fc 'actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2' "${workflow}")" -eq 3 || fail 'all artifact uploads must use the coordinated v7.0.2 immutable pin'
test "$(grep -Fc 'actions/upload-artifact@' "${workflow}")" -eq 3 || fail 'unexpected number of artifact upload references'
if grep -Fq 'actions/upload-artifact@ea165f8d65b6e75b540449e92b4886f43607fa02' "${workflow}"; then
    fail 'the deprecated Node 20 upload-artifact pin remains'
fi

if grep -Eq 'workflow_run|workflow_dispatch|cloud-city-release-complete-|verify-release-authorization|verify-release-completion-marker|trusted-workflow-source|release-candidate-source' "${workflow}"; then
    fail 'obsolete cross-workflow, manual-dispatch, marker, or dual-checkout machinery remains'
fi

printf 'native_release_chain=passed\n'
printf 'main_only_deploy=passed\n'
printf 'stale_release_guard=passed\n'
printf 'main_release_queue=passed\n'
printf 'recovery_identity_guard=passed\n'
printf 'credential_scoped_production_smoke=passed\n'
