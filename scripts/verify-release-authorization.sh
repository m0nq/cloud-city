#!/usr/bin/env bash

set -euo pipefail

fail() {
    printf 'release authorization rejected: %s\n' "$1" >&2
    exit 1
}

: "${GITHUB_EVENT_NAME:?GITHUB_EVENT_NAME is required}"
: "${GITHUB_REF:?GITHUB_REF is required}"
: "${GITHUB_SHA:?GITHUB_SHA is required}"
: "${RELEASE_SHA:?RELEASE_SHA is required}"
: "${CURRENT_MAIN_SHA:?CURRENT_MAIN_SHA is required}"
: "${GITHUB_RUN_ATTEMPT:?GITHUB_RUN_ATTEMPT is required}"

[[ "${GITHUB_EVENT_NAME}" == 'workflow_dispatch' ]] || fail 'release must be manually dispatched'
[[ "${GITHUB_REF}" == 'refs/heads/main' ]] || fail 'release ref must be main'
[[ "${RELEASE_SHA}" =~ ^[0-9a-f]{40}$ ]] || fail 'release SHA must be a full lowercase commit SHA'
[[ "${RELEASE_SHA}" == "${GITHUB_SHA}" ]] || fail 'authorized SHA does not match the workflow SHA'
[[ "${RELEASE_SHA}" == "${CURRENT_MAIN_SHA}" ]] || fail 'main advanced after authorization or the run is stale'
checked_out_sha="$(git rev-parse --verify HEAD^{commit} 2>/dev/null)" || fail 'checked-out HEAD is unavailable'
[[ "${RELEASE_SHA}" == "${checked_out_sha}" ]] || fail 'checked-out HEAD does not match the authorized SHA'
[[ "${GITHUB_RUN_ATTEMPT}" == '1' ]] || fail 'reruns require a fresh workflow dispatch and authorization'

printf 'release_authorization=accepted\n'
