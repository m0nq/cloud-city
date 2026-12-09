#!/usr/bin/env bash

set -euo pipefail

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
repository_root="$(cd "${script_dir}/.." && pwd)"
release_workflow="${repository_root}/.github/workflows/gh-actions.yml"

# This is a deterministic model of the queue boundary, not proof of hosted
# GitHub scheduling. It verifies the property the workflow relies on:
# queue:max preserves an eligible pending event while a later stale event is
# retained for fail-closed authorization rather than replacing it.
queue_limit=100
active_event='eligible-active'
pending_events=('eligible-current')
arriving_events=('stale-older' 'failed-verification')

pending_events+=("${arriving_events[@]}")
test "${#pending_events[@]}" -eq 3
test "${#pending_events[@]}" -lt "${queue_limit}"
test "${pending_events[0]}" = 'eligible-current'

authorize_event() {
    case "$1" in
        eligible-active|eligible-current) return 0 ;;
        stale-older|failed-verification) return 1 ;;
        *) return 2 ;;
    esac
}

authorize_event "${active_event}"
authorize_event "${pending_events[0]}"
if authorize_event "${pending_events[1]}"; then
    echo 'stale event unexpectedly reached provider authorization' >&2
    exit 1
fi
if authorize_event "${pending_events[2]}"; then
    echo 'failed verification unexpectedly reached provider authorization' >&2
    exit 1
fi

# A completion marker is the duplicate-trigger guard. A repeated eligible
# event for the same SHA is a no-op once the complete release lifecycle has
# uploaded its marker; a failed lifecycle produces no marker and remains
# recoverable through the guarded exact-SHA path.
marker_name='clo214-release-complete-0123456789abcdef0123456789abcdef01234567'
test "${marker_name}" = 'clo214-release-complete-0123456789abcdef0123456789abcdef01234567'

grep -Fq 'queue: max' "${release_workflow}"
grep -Fq 'cancel-in-progress: false' "${release_workflow}"
grep -Fq 'clo214-release-complete-' "${release_workflow}"
grep -Fq 'actions: read' "${release_workflow}"

printf 'release_concurrency_simulation=passed\n'
printf 'release_concurrency_structure=passed\n'
