#!/usr/bin/env bash

set -euo pipefail

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
marker_script="${script_dir}/verify-release-completion-marker.sh"
temporary_root="$(mktemp -d)"
trap 'rm -rf "${temporary_root}"' EXIT

release_sha='0123456789abcdef0123456789abcdef01234567'
other_sha='abcdef0123456789abcdef0123456789abcdef01'
fixture_root="${temporary_root}/fixture"
mkdir -p "${fixture_root}/valid-marker" "${fixture_root}/empty-marker" "${fixture_root}/wrong-marker"
printf 'release_sha=%s\nworkflow_run_id=9001\n' "${release_sha}" > "${fixture_root}/valid-marker/clo214-release-complete.txt"
printf 'release_sha=%s\nworkflow_run_id=9001\n' "${other_sha}" > "${fixture_root}/wrong-marker/clo214-release-complete.txt"
printf 'not-the-marker\n' > "${fixture_root}/empty-marker/unrelated.txt"
( cd "${fixture_root}/valid-marker" && zip -q "${fixture_root}/valid.zip" clo214-release-complete.txt )
( cd "${fixture_root}/empty-marker" && zip -q "${fixture_root}/empty.zip" unrelated.txt )
( cd "${fixture_root}/wrong-marker" && zip -q "${fixture_root}/wrong.zip" clo214-release-complete.txt )

fake_bin="${temporary_root}/bin"
mkdir -p "${fake_bin}"
cat > "${fake_bin}/gh" <<'FAKE_GH'
#!/usr/bin/env bash
set -euo pipefail

fixture_case="${GH_FIXTURE_CASE:?GH_FIXTURE_CASE is required}"
fixture_root="${GH_FIXTURE_ROOT:?GH_FIXTURE_ROOT is required}"
arguments="$*"

if [[ "${arguments}" == *'/actions/artifacts?per_page=100'* ]]; then
    case "${fixture_case}" in
        valid|duplicate|wrong-workflow|unsuccessful|incomplete|invalid-marker|missing-marker)
            printf '1\t9001\t%s\tmain\n' "${RELEASE_SHA}"
            ;;
        wrong-sha)
            printf '1\t9001\t%s\tmain\n' 'abcdef0123456789abcdef0123456789abcdef01'
            ;;
        wrong-branch)
            printf '1\t9001\t%s\tfeature\n' "${RELEASE_SHA}"
            ;;
        expired)
            ;;
        *)
            echo "unknown fixture case: ${fixture_case}" >&2
            exit 2
            ;;
    esac
    exit 0
fi

if [[ "${arguments}" == *'/actions/runs/9001'* ]]; then
    case "${fixture_case}" in
        wrong-workflow)
            printf '999999999\tcompleted\tsuccess\tworkflow_run\tmain\t%s\n' "${RELEASE_SHA}"
            ;;
        unsuccessful)
            printf '103840239\tcompleted\tfailure\tworkflow_run\tmain\t%s\n' "${RELEASE_SHA}"
            ;;
        incomplete)
            printf '103840239\tin_progress\t\tworkflow_run\tmain\t%s\n' "${RELEASE_SHA}"
            ;;
        *)
            printf '103840239\tcompleted\tsuccess\tworkflow_run\tmain\t%s\n' "${RELEASE_SHA}"
            ;;
    esac
    exit 0
fi

if [[ "${arguments}" == *'/actions/artifacts/1/zip'* ]]; then
    case "${fixture_case}" in
        invalid-marker) cat "${fixture_root}/wrong.zip" ;;
        missing-marker) cat "${fixture_root}/empty.zip" ;;
        *) cat "${fixture_root}/valid.zip" ;;
    esac
    exit 0
fi

echo "unexpected gh invocation: ${arguments}" >&2
exit 2
FAKE_GH
chmod +x "${fake_bin}/gh"

run_case() {
    local fixture_case="$1"
    local expected_status="$2"
    local expected_output="$3"
    local output
    local status=0

    output="$(PATH="${fake_bin}:${PATH}" GH_TOKEN=test-token GITHUB_REPOSITORY=m0nq/cloud-city RELEASE_SHA="${release_sha}" EXPECTED_RELEASE_WORKFLOW_ID=103840239 GH_FIXTURE_CASE="${fixture_case}" GH_FIXTURE_ROOT="${fixture_root}" bash "${marker_script}" 2>/dev/null)" || status=$?
    test "${status}" -eq "${expected_status}"
    test "${output}" = "${expected_output}"
}

run_case valid 0 'already_completed=true'
run_case duplicate 0 'already_completed=true'
run_case wrong-workflow 0 'already_completed=false'
run_case wrong-sha 0 'already_completed=false'
run_case wrong-branch 0 'already_completed=false'
run_case unsuccessful 0 'already_completed=false'
run_case incomplete 0 'already_completed=false'
run_case expired 0 'already_completed=false'
run_case invalid-marker 1 ''
run_case missing-marker 1 ''

printf 'completion_marker_contract=passed\n'
