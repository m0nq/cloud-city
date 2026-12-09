#!/usr/bin/env bash

set -euo pipefail

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
authorization_script="${script_dir}/verify-release-authorization.sh"
repository_root="$(cd "${script_dir}/.." && pwd)"
candidate_workflow="${repository_root}/.github/workflows/candidate-verify.yml"
release_workflow="${repository_root}/.github/workflows/gh-actions.yml"
completion_marker_script="${repository_root}/scripts/verify-release-completion-marker.sh"
checkout_layout_script="${repository_root}/scripts/test-release-checkout-layout.sh"
completion_marker_test_script="${repository_root}/scripts/test-release-completion-marker.sh"
playwright_config="${repository_root}/playwright.config.ts"
cd "${repository_root}"

sha="$(git rev-parse --verify HEAD^{commit})"
mismatch_sha='0123456789abcdef0123456789abcdef01234567'
if [[ "${sha}" == "${mismatch_sha}" ]]; then
    mismatch_sha='abcdef0123456789abcdef0123456789abcdef01'
fi

common_env=(
    GITHUB_REF=refs/heads/main
    GITHUB_SHA="${sha}"
    RELEASE_SHA="${sha}"
    CURRENT_MAIN_SHA="${sha}"
    GITHUB_RUN_ATTEMPT=1
    GITHUB_WORKFLOW='CI/CD Pipeline'
    EXPECTED_UPSTREAM_WORKFLOW_ID=439181197
    EXPECTED_REPOSITORY='m0nq/cloud-city'
)

expect_success() {
    local label="$1"
    shift
    if ! env "${common_env[@]}" "$@" bash "${authorization_script}" >/dev/null; then
        printf 'expected success: %s\n' "${label}" >&2
        exit 1
    fi
}

expect_failure() {
    local label="$1"
    shift
    if env "${common_env[@]}" "$@" bash "${authorization_script}" >/dev/null 2>&1; then
        printf 'expected failure: %s\n' "${label}" >&2
        exit 1
    fi
}

expect_success manual-recovery GITHUB_EVENT_NAME=workflow_dispatch
expect_success automatic-main-merge \
    GITHUB_EVENT_NAME=workflow_run \
    UPSTREAM_WORKFLOW_ID=439181197 \
    UPSTREAM_WORKFLOW_NAME='Candidate verification' \
    UPSTREAM_REPOSITORY='m0nq/cloud-city' \
    UPSTREAM_EVENT=push \
    UPSTREAM_CONCLUSION=success \
    UPSTREAM_HEAD_BRANCH=main \
    UPSTREAM_HEAD_SHA="${sha}" \
    UPSTREAM_RUN_ATTEMPT=1
expect_failure stale-automatic-main-merge \
    GITHUB_EVENT_NAME=workflow_run \
    CURRENT_MAIN_SHA="${mismatch_sha}" \
    UPSTREAM_WORKFLOW_ID=439181197 \
    UPSTREAM_WORKFLOW_NAME='Candidate verification' \
    UPSTREAM_REPOSITORY='m0nq/cloud-city' \
    UPSTREAM_EVENT=push \
    UPSTREAM_CONCLUSION=success \
    UPSTREAM_HEAD_BRANCH=main \
    UPSTREAM_HEAD_SHA="${sha}" \
    UPSTREAM_RUN_ATTEMPT=1
# An ineligible older event must not poison a later eligible event for the
# current main revision.
expect_success newest-eligible-after-stale-event \
    GITHUB_EVENT_NAME=workflow_run \
    UPSTREAM_WORKFLOW_ID=439181197 \
    UPSTREAM_WORKFLOW_NAME='Candidate verification' \
    UPSTREAM_REPOSITORY='m0nq/cloud-city' \
    UPSTREAM_EVENT=push \
    UPSTREAM_CONCLUSION=success \
    UPSTREAM_HEAD_BRANCH=main \
    UPSTREAM_HEAD_SHA="${sha}" \
    UPSTREAM_RUN_ATTEMPT=1

expect_failure missing-event GITHUB_EVENT_NAME=
expect_failure wrong-event GITHUB_EVENT_NAME=push
expect_failure wrong-branch GITHUB_EVENT_NAME=workflow_dispatch GITHUB_REF=refs/heads/feature
expect_failure mismatched-manual-sha GITHUB_EVENT_NAME=workflow_dispatch GITHUB_SHA="${mismatch_sha}" RELEASE_SHA="${sha}"
expect_failure stale-main GITHUB_EVENT_NAME=workflow_dispatch CURRENT_MAIN_SHA="${mismatch_sha}"
expect_failure checked-out-head-mismatch GITHUB_EVENT_NAME=workflow_dispatch GITHUB_SHA="${mismatch_sha}" RELEASE_SHA="${mismatch_sha}" CURRENT_MAIN_SHA="${mismatch_sha}"
expect_failure release-rerun GITHUB_EVENT_NAME=workflow_dispatch GITHUB_RUN_ATTEMPT=2
expect_failure wrong-upstream-workflow-id \
    GITHUB_EVENT_NAME=workflow_run \
    UPSTREAM_WORKFLOW_ID=123456789 \
    UPSTREAM_WORKFLOW_NAME='Candidate verification' \
    UPSTREAM_REPOSITORY='m0nq/cloud-city' \
    UPSTREAM_EVENT=push \
    UPSTREAM_CONCLUSION=success \
    UPSTREAM_HEAD_BRANCH=main \
    UPSTREAM_HEAD_SHA="${sha}" \
    UPSTREAM_RUN_ATTEMPT=1
expect_failure wrong-upstream-workflow-name \
    GITHUB_EVENT_NAME=workflow_run \
    UPSTREAM_WORKFLOW_ID=439181197 \
    UPSTREAM_WORKFLOW_NAME='Untrusted workflow' \
    UPSTREAM_REPOSITORY='m0nq/cloud-city' \
    UPSTREAM_EVENT=push \
    UPSTREAM_CONCLUSION=success \
    UPSTREAM_HEAD_BRANCH=main \
    UPSTREAM_HEAD_SHA="${sha}" \
    UPSTREAM_RUN_ATTEMPT=1
expect_failure wrong-upstream-repository \
    GITHUB_EVENT_NAME=workflow_run \
    UPSTREAM_WORKFLOW_ID=439181197 \
    UPSTREAM_WORKFLOW_NAME='Candidate verification' \
    UPSTREAM_REPOSITORY='attacker/cloud-city' \
    UPSTREAM_EVENT=push \
    UPSTREAM_CONCLUSION=success \
    UPSTREAM_HEAD_BRANCH=main \
    UPSTREAM_HEAD_SHA="${sha}" \
    UPSTREAM_RUN_ATTEMPT=1
expect_failure wrong-upstream-event \
    GITHUB_EVENT_NAME=workflow_run \
    UPSTREAM_WORKFLOW_ID=439181197 \
    UPSTREAM_WORKFLOW_NAME='Candidate verification' \
    UPSTREAM_REPOSITORY='m0nq/cloud-city' \
    UPSTREAM_EVENT=pull_request \
    UPSTREAM_CONCLUSION=success \
    UPSTREAM_HEAD_BRANCH=main \
    UPSTREAM_HEAD_SHA="${sha}" \
    UPSTREAM_RUN_ATTEMPT=1
expect_failure failed-upstream \
    GITHUB_EVENT_NAME=workflow_run \
    UPSTREAM_WORKFLOW_ID=439181197 \
    UPSTREAM_WORKFLOW_NAME='Candidate verification' \
    UPSTREAM_REPOSITORY='m0nq/cloud-city' \
    UPSTREAM_EVENT=push \
    UPSTREAM_CONCLUSION=failure \
    UPSTREAM_HEAD_BRANCH=main \
    UPSTREAM_HEAD_SHA="${sha}" \
    UPSTREAM_RUN_ATTEMPT=1
expect_failure cancelled-upstream \
    GITHUB_EVENT_NAME=workflow_run \
    UPSTREAM_WORKFLOW_ID=439181197 \
    UPSTREAM_WORKFLOW_NAME='Candidate verification' \
    UPSTREAM_REPOSITORY='m0nq/cloud-city' \
    UPSTREAM_EVENT=push \
    UPSTREAM_CONCLUSION=cancelled \
    UPSTREAM_HEAD_BRANCH=main \
    UPSTREAM_HEAD_SHA="${sha}" \
    UPSTREAM_RUN_ATTEMPT=1
expect_failure wrong-upstream-branch \
    GITHUB_EVENT_NAME=workflow_run \
    UPSTREAM_WORKFLOW_ID=439181197 \
    UPSTREAM_WORKFLOW_NAME='Candidate verification' \
    UPSTREAM_REPOSITORY='m0nq/cloud-city' \
    UPSTREAM_EVENT=push \
    UPSTREAM_CONCLUSION=success \
    UPSTREAM_HEAD_BRANCH=feature \
    UPSTREAM_HEAD_SHA="${sha}" \
    UPSTREAM_RUN_ATTEMPT=1
expect_failure upstream-rerun \
    GITHUB_EVENT_NAME=workflow_run \
    UPSTREAM_WORKFLOW_ID=439181197 \
    UPSTREAM_WORKFLOW_NAME='Candidate verification' \
    UPSTREAM_REPOSITORY='m0nq/cloud-city' \
    UPSTREAM_EVENT=push \
    UPSTREAM_CONCLUSION=success \
    UPSTREAM_HEAD_BRANCH=main \
    UPSTREAM_HEAD_SHA="${sha}" \
    UPSTREAM_RUN_ATTEMPT=2

grep -Fq "branches: ['**']" "${candidate_workflow}"
grep -Fq 'workflow_call:' "${candidate_workflow}"
grep -Fq "group: candidate-verify-\${{ github.event_name == 'workflow_call' && 'recovery' || github.ref }}" "${candidate_workflow}"
grep -Fq 'cancel-in-progress: ${{ github.event_name != '\''workflow_call'\'' }}' "${candidate_workflow}"
grep -Fq 'playwright test e2e/clo-171-relationship.spec.ts' "${candidate_workflow}"
grep -Fq 'assert-playwright-report.mjs "${PLAYWRIGHT_JSON_OUTPUT_NAME}" 8' "${candidate_workflow}"
grep -Fq 'Upload synthetic browser evidence' "${candidate_workflow}"
grep -Fq 'clo140-playwright.json' "${candidate_workflow}"
grep -Fq 'assert-jest-report.mjs' "${candidate_workflow}"
grep -Fq "CLO140_USE_EXISTING_BUILD: '1'" "${candidate_workflow}"
grep -Fq 'test-vercel-build-with-local-config.sh' "${candidate_workflow}"
grep -Fq 'Seed trusted layout sentinel' "${candidate_workflow}"
grep -Fq 'git -C release-candidate-source rev-parse HEAD' "${candidate_workflow}"
grep -Fq 'ref: ${{ inputs.expected_sha || github.sha }}' "${candidate_workflow}"
grep -Fq 'rm -rf -- trusted-workflow-source release-candidate-source' "${candidate_workflow}"
if grep -Fq 'secrets.' "${candidate_workflow}"; then
    printf 'candidate verification must not reference secrets\n' >&2
    exit 1
fi

grep -Fq 'workflow_run:' "${release_workflow}"
grep -Fq 'workflows:' "${release_workflow}"
grep -Fq 'workflow_dispatch:' "${release_workflow}"
grep -Fq 'environment:' "${release_workflow}"
grep -Fq 'name: Production' "${release_workflow}"
grep -Fq 'cancel-in-progress: false' "${release_workflow}"
grep -Fq 'queue: max' "${release_workflow}"
grep -Fq 'actions: read' "${release_workflow}"
grep -Fq 'ref: ${{ github.workflow_sha }}' "${release_workflow}"
test "$(grep -Fc 'path: release-candidate-source' "${release_workflow}")" -eq 2
if grep -Fq 'clean: false' "${release_workflow}"; then
    printf 'release checkout must not rely on clean:false to preserve trusted source\n' >&2
    exit 1
fi
grep -Fq 'trusted-workflow-source/scripts/verify-release-authorization.sh' "${release_workflow}"
grep -Fq 'trusted-workflow-source/scripts/setup-vercel-cli.sh' "${release_workflow}"
grep -Fq 'trusted-workflow-source/scripts/verify-release-completion-marker.sh' "${release_workflow}"
grep -Fq "EXPECTED_RELEASE_WORKFLOW_ID: '103840239'" "${release_workflow}"
test -x "${completion_marker_script}"
test -x "${checkout_layout_script}"
test -x "${completion_marker_test_script}"
grep -Fq '.workflow_run.head_sha' "${completion_marker_script}"
grep -Fq '.workflow_run.head_branch' "${completion_marker_script}"
grep -Fq '.workflow_id' "${completion_marker_script}"
grep -Fq 'release_run_status' "${completion_marker_script}"
grep -Fq 'release_run_conclusion' "${completion_marker_script}"
grep -Fq 'workflow_run_id=' "${completion_marker_script}"
grep -Fq "EXPECTED_UPSTREAM_WORKFLOW_ID: '439181197'" "${release_workflow}"
grep -Fq 'UPSTREAM_HEAD_SHA' "${release_workflow}"
grep -Fq 'UPSTREAM_RUN_ATTEMPT' "${release_workflow}"
grep -Fq 'public_smoke:' "${release_workflow}"
grep -Fq 'clo214-release-complete-' "${release_workflow}"
grep -Fq 'already_completed' "${release_workflow}"
grep -Fq 'clo-214-production-smoke.spec.ts' "${repository_root}/playwright.production.config.ts"
grep -Fq 'consumeIntentionalAbort' "${repository_root}/e2e/clo-214-production-smoke.spec.ts"
grep -Fq 'filterUnexpectedConsoleErrors' "${repository_root}/e2e/clo-214-production-smoke.spec.ts"
if sed -n '/name: Build Project Artifacts/,/name: Assert prebuilt Vercel Function runtimes/p' "${release_workflow}" | grep -Fq -- '--token='; then
    printf 'Vercel build must not receive a management token\n' >&2
    exit 1
fi
grep -Fq 'deploy --prebuilt --prod --token=' "${release_workflow}"
grep -Fq "testMatch: 'clo-171-relationship.spec.ts'" "${playwright_config}"
grep -Fq "testIgnore: 'clo-214-production-smoke.spec.ts'" "${playwright_config}"
grep -Fq 'CLO140_USE_EXISTING_BUILD' "${playwright_config}"
grep -Fq 'deploymentEnabled' "${repository_root}/vercel.json"
if grep -Fq 'deploymentEnabled: true' "${repository_root}/vercel.json"; then
    printf 'native Vercel Git deployments must remain disabled\n' >&2
    exit 1
fi

provider_check_line="$(grep -nF 'name: Recheck exact revision before provider operations' "${release_workflow}" | cut -d: -f1)"
final_check_line="$(grep -nF 'name: Recheck exact revision immediately before deployment' "${release_workflow}" | cut -d: -f1)"
deploy_line="$(grep -nF 'name: Deploy Project Artifacts to Vercel' "${release_workflow}" | cut -d: -f1)"
test -n "${provider_check_line}"
test -n "${final_check_line}"
test -n "${deploy_line}"
(( provider_check_line < final_check_line && final_check_line < deploy_line ))

printf 'release_boundary_structure=passed\n'
printf 'release_authorization_tests=passed\n'
