#!/usr/bin/env bash

set -euo pipefail

fail() {
    printf 'release authorization rejected: %s\n' "$1" >&2
    exit 1
}

: "${GITHUB_EVENT_NAME:?GITHUB_EVENT_NAME is required}"
: "${GITHUB_REF:?GITHUB_REF is required}"
: "${RELEASE_SHA:?RELEASE_SHA is required}"
: "${CURRENT_MAIN_SHA:?CURRENT_MAIN_SHA is required}"
: "${GITHUB_RUN_ATTEMPT:?GITHUB_RUN_ATTEMPT is required}"
: "${GITHUB_WORKFLOW:?GITHUB_WORKFLOW is required}"

[[ "${GITHUB_WORKFLOW}" == 'CI/CD Pipeline' ]] || fail 'release must run from the trusted CI/CD Pipeline workflow'
[[ "${GITHUB_REF}" == 'refs/heads/main' ]] || fail 'release ref must be main'
[[ "${RELEASE_SHA}" =~ ^[0-9a-f]{40}$ ]] || fail 'release SHA must be a full lowercase commit SHA'
[[ "${CURRENT_MAIN_SHA}" =~ ^[0-9a-f]{40}$ ]] || fail 'current main SHA must be a full lowercase commit SHA'
[[ "${RELEASE_SHA}" == "${CURRENT_MAIN_SHA}" ]] || fail 'main advanced after authorization or the run is stale'
checked_out_sha="$(git rev-parse --verify HEAD^{commit} 2>/dev/null)" || fail 'checked-out HEAD is unavailable'
[[ "${RELEASE_SHA}" == "${checked_out_sha}" ]] || fail 'checked-out HEAD does not match the authorized SHA'
[[ "${GITHUB_RUN_ATTEMPT}" == '1' ]] || fail 'reruns require a fresh workflow dispatch and authorization'

case "${GITHUB_EVENT_NAME}" in
    workflow_dispatch)
        : "${GITHUB_SHA:?GITHUB_SHA is required for manual recovery}"
        [[ "${GITHUB_SHA}" =~ ^[0-9a-f]{40}$ ]] || fail 'manual workflow SHA must be a full lowercase commit SHA'
        [[ "${RELEASE_SHA}" == "${GITHUB_SHA}" ]] || fail 'manual recovery SHA does not match the dispatch revision'
        ;;
    workflow_run)
        : "${UPSTREAM_WORKFLOW_ID:?UPSTREAM_WORKFLOW_ID is required}"
        : "${UPSTREAM_WORKFLOW_NAME:?UPSTREAM_WORKFLOW_NAME is required}"
        : "${UPSTREAM_REPOSITORY:?UPSTREAM_REPOSITORY is required}"
        : "${UPSTREAM_EVENT:?UPSTREAM_EVENT is required}"
        : "${UPSTREAM_CONCLUSION:?UPSTREAM_CONCLUSION is required}"
        : "${UPSTREAM_HEAD_BRANCH:?UPSTREAM_HEAD_BRANCH is required}"
        : "${UPSTREAM_HEAD_SHA:?UPSTREAM_HEAD_SHA is required}"
        : "${UPSTREAM_RUN_ATTEMPT:?UPSTREAM_RUN_ATTEMPT is required}"
        : "${EXPECTED_UPSTREAM_WORKFLOW_ID:?EXPECTED_UPSTREAM_WORKFLOW_ID is required}"
        : "${EXPECTED_REPOSITORY:?EXPECTED_REPOSITORY is required}"
        [[ "${UPSTREAM_WORKFLOW_ID}" == "${EXPECTED_UPSTREAM_WORKFLOW_ID}" ]] || fail 'upstream workflow ID is not trusted'
        [[ "${UPSTREAM_WORKFLOW_NAME}" == 'Candidate verification' ]] || fail 'upstream workflow name is not trusted'
        [[ "${UPSTREAM_REPOSITORY}" == "${EXPECTED_REPOSITORY}" ]] || fail 'upstream repository is not trusted'
        [[ "${UPSTREAM_EVENT}" == 'push' ]] || fail 'upstream workflow must originate from a push'
        [[ "${UPSTREAM_CONCLUSION}" == 'success' ]] || fail 'upstream verification did not succeed'
        [[ "${UPSTREAM_HEAD_BRANCH}" == 'main' ]] || fail 'upstream head branch must be main'
        [[ "${UPSTREAM_HEAD_SHA}" =~ ^[0-9a-f]{40}$ ]] || fail 'upstream head SHA must be a full lowercase commit SHA'
        [[ "${UPSTREAM_HEAD_SHA}" == "${RELEASE_SHA}" ]] || fail 'release SHA does not match the upstream head SHA'
        [[ "${UPSTREAM_RUN_ATTEMPT}" == '1' ]] || fail 'upstream reruns are not release candidates'
        ;;
    *)
        fail 'release event is not eligible'
        ;;
esac

printf 'release_authorization=accepted\n'
