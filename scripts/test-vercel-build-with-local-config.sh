#!/usr/bin/env bash

set -euo pipefail

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
repository_root="$(cd "${script_dir}/.." && pwd)"
vercel_bin="${VERCEL_BIN:-${repository_root}/tools/vercel-cli/node_modules/.bin/vercel}"

if [[ ! -x "${vercel_bin}" ]]; then
    printf 'pinned Vercel CLI is unavailable: %s\n' "${vercel_bin}" >&2
    exit 1
fi

fixture_dir="$(mktemp -d "${TMPDIR:-/tmp}/clo214-vercel-build.XXXXXX")"
cache_dir="$(mktemp -d "${TMPDIR:-/tmp}/clo214-vercel-cache.XXXXXX")"
trap 'rm -rf -- "${fixture_dir}" "${cache_dir}"' EXIT

mkdir -p "${fixture_dir}/.vercel"
printf '%s\n' '<!doctype html><html><body><h1>CLO-214 synthetic build</h1></body></html>' > "${fixture_dir}/index.html"
printf '%s\n' '{"cleanUrls":true}' > "${fixture_dir}/vercel.json"
printf '%s\n' \
    '{' \
    '  "projectId": "prj_clo214_synthetic",' \
    '  "orgId": "team_clo214_synthetic",' \
    '  "settings": {' \
    '    "framework": null,' \
    '    "devCommand": null,' \
    '    "installCommand": null,' \
    '    "buildCommand": null,' \
    '    "outputDirectory": null,' \
    '    "rootDirectory": null,' \
    '    "directoryListing": false,' \
    '    "nodeVersion": "26.x"' \
    '  }' \
    '}' > "${fixture_dir}/.vercel/project.json"

env \
    -u CC_VERCEL_TOKEN \
    -u VERCEL_TOKEN \
    -u VERCEL_AUTH_TOKEN \
    -u VERCEL_ORG_ID \
    -u VERCEL_PROJECT_ID \
    VERCEL_TELEMETRY_DISABLED=1 \
    XDG_CACHE_HOME="${cache_dir}" \
    "${vercel_bin}" build --prod --yes \
    --cwd "${fixture_dir}" >/dev/null

test -f "${fixture_dir}/.vercel/output/config.json"
printf 'vercel_build_without_management_token=passed\n'
