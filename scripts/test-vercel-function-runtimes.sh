#!/usr/bin/env bash

set -euo pipefail

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
runtime_script="${script_dir}/assert-vercel-function-runtimes.mjs"
temporary_root="$(mktemp -d)"
trap 'rm -rf "${temporary_root}"' EXIT

release_sha='0123456789abcdef0123456789abcdef01234567'

write_config() {
    local config_path="$1"
    local config_json="$2"
    mkdir -p "$(dirname "${config_path}")"
    printf '%s\n' "${config_json}" > "${config_path}"
}

run_valid_case() {
    local fixture_root="${temporary_root}/valid"
    local evidence_path="${fixture_root}/evidence.json"
    write_config "${fixture_root}/output/functions/blog.func/.vc-config.json" '{"runtime":"nodejs26.x","launcherType":"Nodejs"}'
    write_config "${fixture_root}/output/functions/edge.func/.vc-config.json" '{"runtime":"edge","entrypoint":"index.js"}'
    node "${runtime_script}" "${fixture_root}/output" nodejs26.x "${release_sha}" "${evidence_path}" > "${fixture_root}/summary.json"
    node - "${evidence_path}" <<'NODE'
const fs = require('node:fs');
const evidence = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
if (evidence.release_sha !== '0123456789abcdef0123456789abcdef01234567') process.exit(1);
if (evidence.node_function_count !== 1 || evidence.edge_function_count !== 1) process.exit(1);
if (evidence.node_runtimes.length !== 1 || evidence.node_runtimes[0] !== 'nodejs26.x') process.exit(1);
NODE
}

run_invalid_case() {
    local name="$1"
    local runtime="$2"
    local fixture_root="${temporary_root}/${name}"
    write_config "${fixture_root}/output/functions/server.func/.vc-config.json" "${runtime}"
    if node "${runtime_script}" "${fixture_root}/output" nodejs26.x "${release_sha}" "${fixture_root}/evidence.json" > /dev/null 2>&1; then
        echo "${name} unexpectedly passed" >&2
        exit 1
    fi
}

run_valid_case
run_invalid_case wrong-runtime '{"runtime":"nodejs24.x","launcherType":"Nodejs"}'
run_invalid_case edge-only '{"runtime":"edge","entrypoint":"index.js"}'

printf 'vercel_function_runtime_contract=passed\n'
