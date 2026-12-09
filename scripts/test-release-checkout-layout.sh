#!/usr/bin/env bash

set -euo pipefail

# Filesystem regression for actions/checkout@de0fac2e4500dabe0009e67214ff5f5447ce83dd.
# Its pinned prepareExistingDirectory implementation removes every entry in a
# destination that does not contain a valid .git directory, regardless of the
# clean input. The fixture exercises that behavior in fresh directories rather
# than asserting workflow text alone.

temporary_root="$(mktemp -d)"
trap 'rm -rf "${temporary_root}"' EXIT

prepare_existing_directory_fixture() {
    local repository_path="$1"

    if [[ ! -d "${repository_path}/.git" ]]; then
        find "${repository_path}" -mindepth 1 -maxdepth 1 -exec rm -rf {} +
    fi
}

legacy_workspace="${temporary_root}/legacy-workspace"
mkdir -p "${legacy_workspace}/trusted-workflow-source"
printf 'trusted\n' > "${legacy_workspace}/trusted-workflow-source/sentinel.txt"
prepare_existing_directory_fixture "${legacy_workspace}"
if [[ -e "${legacy_workspace}/trusted-workflow-source/sentinel.txt" ]]; then
    echo 'legacy overlapping checkout unexpectedly preserved trusted source' >&2
    exit 1
fi

isolated_workspace="${temporary_root}/isolated-workspace"
trusted_source="${isolated_workspace}/trusted-workflow-source"
candidate_source="${isolated_workspace}/release-candidate-source"
mkdir -p "${trusted_source}" "${candidate_source}"
printf 'trusted\n' > "${trusted_source}/sentinel.txt"
printf 'stale-candidate\n' > "${candidate_source}/stale.txt"
prepare_existing_directory_fixture "${candidate_source}"

test -f "${trusted_source}/sentinel.txt"
if [[ -e "${candidate_source}/stale.txt" ]]; then
    echo 'isolated candidate checkout did not prepare its own destination' >&2
    exit 1
fi

git -C "${candidate_source}" init -q
test "$(git -C "${candidate_source}" rev-parse --is-inside-work-tree)" = 'true'
test -f "${trusted_source}/sentinel.txt"

printf 'legacy_overlap_fixture=removed_trusted_source\n'
printf 'isolated_checkout_fixture=preserved_trusted_source\n'
printf 'release_checkout_layout=passed\n'
