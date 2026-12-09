#!/usr/bin/env bash

set -euo pipefail

: "${GH_TOKEN:?GH_TOKEN is required}"
: "${GITHUB_REPOSITORY:?GITHUB_REPOSITORY is required}"
: "${RELEASE_SHA:?RELEASE_SHA is required}"
: "${EXPECTED_RELEASE_WORKFLOW_ID:?EXPECTED_RELEASE_WORKFLOW_ID is required}"

marker_name="clo214-release-complete-${RELEASE_SHA}"
artifact_rows="$(gh api --paginate "repos/${GITHUB_REPOSITORY}/actions/artifacts?per_page=100" --jq ".artifacts[] | select(.expired == false and .name == \"${marker_name}\" and .workflow_run != null) | [.id, .workflow_run.id, .workflow_run.head_sha, .workflow_run.head_branch] | @tsv")"

while IFS=$'\t' read -r artifact_id release_run_id release_run_sha release_run_branch; do
    [[ -n "${artifact_id}" ]] || continue
    [[ "${release_run_sha}" == "${RELEASE_SHA}" ]] || continue
    [[ "${release_run_branch}" == 'main' ]] || continue
    release_run_metadata="$(gh api "repos/${GITHUB_REPOSITORY}/actions/runs/${release_run_id}" --jq '[.workflow_id, .status, .conclusion, .event, .head_branch, .head_sha] | @tsv')"
    IFS=$'\t' read -r release_workflow_id release_run_status release_run_conclusion release_run_event release_run_metadata_branch release_run_metadata_sha <<< "${release_run_metadata}"
    [[ "${release_workflow_id}" == "${EXPECTED_RELEASE_WORKFLOW_ID}" ]] || continue
    [[ "${release_run_status}" == 'completed' ]] || continue
    [[ "${release_run_conclusion}" == 'success' ]] || continue
    [[ "${release_run_event}" == 'workflow_run' || "${release_run_event}" == 'workflow_dispatch' ]] || continue
    [[ "${release_run_metadata_branch}" == 'main' ]] || continue
    [[ "${release_run_metadata_sha}" == "${RELEASE_SHA}" ]] || continue

    temporary_directory="$(mktemp -d)"
    trap 'rm -rf "${temporary_directory}"' EXIT
    gh api "repos/${GITHUB_REPOSITORY}/actions/artifacts/${artifact_id}/zip" > "${temporary_directory}/marker.zip"
    unzip -q "${temporary_directory}/marker.zip" -d "${temporary_directory}/marker"
    marker_file="${temporary_directory}/marker/clo214-release-complete.txt"
    test -f "${marker_file}"
    grep -Fqx "release_sha=${RELEASE_SHA}" "${marker_file}"
    grep -Fqx "workflow_run_id=${release_run_id}" "${marker_file}"
    printf 'already_completed=true\n'
    exit 0
done <<< "${artifact_rows}"

printf 'already_completed=false\n'
