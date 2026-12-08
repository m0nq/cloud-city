#!/usr/bin/env bash

set -euo pipefail

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
authorization_script="${script_dir}/verify-release-authorization.sh"
repository_root="$(cd "${script_dir}/.." && pwd)"
candidate_workflow="${repository_root}/.github/workflows/candidate-verify.yml"
release_workflow="${repository_root}/.github/workflows/gh-actions.yml"
cd "${repository_root}"
sha="$(git rev-parse --verify HEAD^{commit})"
mismatch_sha='0123456789abcdef0123456789abcdef01234567'
if [[ "${sha}" == "${mismatch_sha}" ]]; then
    mismatch_sha='abcdef0123456789abcdef0123456789abcdef01'
fi

expect_success() {
    if ! env \
        GITHUB_EVENT_NAME=workflow_dispatch \
        GITHUB_REF=refs/heads/main \
        GITHUB_SHA="${sha}" \
        RELEASE_SHA="${sha}" \
        CURRENT_MAIN_SHA="${sha}" \
        GITHUB_RUN_ATTEMPT=1 \
        bash "${authorization_script}" >/dev/null; then
        printf 'expected success: %s\n' "$1" >&2
        exit 1
    fi
}

expect_failure() {
    if env "$@" bash "${authorization_script}" >/dev/null 2>&1; then
        printf 'expected failure: %s\n' "${1:-case}" >&2
        exit 1
    fi
}

expect_success 'exact current main SHA'

expect_failure case=missing-authorization \
    GITHUB_EVENT_NAME=workflow_dispatch GITHUB_REF=refs/heads/main \
    GITHUB_SHA="${sha}" RELEASE_SHA= CURRENT_MAIN_SHA="${sha}" GITHUB_RUN_ATTEMPT=1
expect_failure case=wrong-event \
    GITHUB_EVENT_NAME=push GITHUB_REF=refs/heads/main \
    GITHUB_SHA="${sha}" RELEASE_SHA="${sha}" CURRENT_MAIN_SHA="${sha}" GITHUB_RUN_ATTEMPT=1
expect_failure case=wrong-branch \
    GITHUB_EVENT_NAME=workflow_dispatch GITHUB_REF=refs/heads/feature \
    GITHUB_SHA="${sha}" RELEASE_SHA="${sha}" CURRENT_MAIN_SHA="${sha}" GITHUB_RUN_ATTEMPT=1
expect_failure case=mismatched-sha \
    GITHUB_EVENT_NAME=workflow_dispatch GITHUB_REF=refs/heads/main \
    GITHUB_SHA="${sha}" RELEASE_SHA=abcdef0123456789abcdef0123456789abcdef01 CURRENT_MAIN_SHA="${sha}" GITHUB_RUN_ATTEMPT=1
expect_failure case=stale-main \
    GITHUB_EVENT_NAME=workflow_dispatch GITHUB_REF=refs/heads/main \
    GITHUB_SHA="${sha}" RELEASE_SHA="${sha}" CURRENT_MAIN_SHA="${mismatch_sha}" GITHUB_RUN_ATTEMPT=1
expect_failure case=checked-out-head-mismatch \
    GITHUB_EVENT_NAME=workflow_dispatch GITHUB_REF=refs/heads/main \
    GITHUB_SHA="${mismatch_sha}" RELEASE_SHA="${mismatch_sha}" CURRENT_MAIN_SHA="${mismatch_sha}" GITHUB_RUN_ATTEMPT=1
expect_failure case=rerun \
    GITHUB_EVENT_NAME=workflow_dispatch GITHUB_REF=refs/heads/main \
    GITHUB_SHA="${sha}" RELEASE_SHA="${sha}" CURRENT_MAIN_SHA="${sha}" GITHUB_RUN_ATTEMPT=2

grep -Fq "branches: ['**']" "${candidate_workflow}"
grep -Fq 'workflow_call:' "${candidate_workflow}"
if grep -Fq 'secrets.' "${candidate_workflow}"; then
    printf 'candidate verification must not reference secrets\n' >&2
    exit 1
fi
grep -Fq 'workflow_dispatch:' "${release_workflow}"
grep -Fq 'environment:' "${release_workflow}"
grep -Fq 'name: Production' "${release_workflow}"
grep -Fq 'cancel-in-progress: false' "${release_workflow}"
grep -Fq 'GITHUB_RUN_ATTEMPT' "${release_workflow}"
provider_check_line="$(grep -nF 'name: Recheck exact revision before provider operations' "${release_workflow}" | cut -d: -f1)"
final_check_line="$(grep -nF 'name: Recheck exact revision immediately before deployment' "${release_workflow}" | cut -d: -f1)"
deploy_line="$(grep -nF 'name: Deploy Project Artifacts to Vercel' "${release_workflow}" | cut -d: -f1)"
test -n "${provider_check_line}"
test -n "${final_check_line}"
test -n "${deploy_line}"
(( provider_check_line < final_check_line && final_check_line < deploy_line ))

printf 'release_boundary_structure=passed\n'
printf 'release_authorization_tests=passed\n'
