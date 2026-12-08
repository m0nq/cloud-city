#!/usr/bin/env bash

set -euo pipefail

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
authorization_script="${script_dir}/verify-release-authorization.sh"
sha='0123456789abcdef0123456789abcdef01234567'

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
    GITHUB_SHA="${sha}" RELEASE_SHA="${sha}" CURRENT_MAIN_SHA=abcdef0123456789abcdef0123456789abcdef01 GITHUB_RUN_ATTEMPT=1
expect_failure case=rerun \
    GITHUB_EVENT_NAME=workflow_dispatch GITHUB_REF=refs/heads/main \
    GITHUB_SHA="${sha}" RELEASE_SHA="${sha}" CURRENT_MAIN_SHA="${sha}" GITHUB_RUN_ATTEMPT=2

printf 'release_authorization_tests=passed\n'
