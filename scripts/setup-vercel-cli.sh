#!/usr/bin/env bash
set -euo pipefail

tool_dir="${RUNNER_TEMP}/cc-vercel-tools"
mkdir -p "${tool_dir}"
vercel_tarball="$(npm pack --silent --ignore-scripts --pack-destination "${tool_dir}" --registry=https://registry.npmjs.org "vercel@${VERCEL_CLI_VERSION}")"
vercel_tarball="${tool_dir}/${vercel_tarball}"
actual_vercel_integrity="sha512-$(openssl dgst -sha512 -binary "${vercel_tarball}" | openssl base64 -A)"
test "${actual_vercel_integrity}" = "${VERCEL_CLI_INTEGRITY}"
vercel_published_at="$(npm view --registry=https://registry.npmjs.org "vercel@${VERCEL_CLI_VERSION}" time --json | node -e 'let value=""; process.stdin.on("data", chunk => value += chunk).on("end", () => { const times = JSON.parse(value); const published = times[process.argv[1]]; if (!published) process.exit(1); process.stdout.write(published); });' "${VERCEL_CLI_VERSION}")"
node - "${vercel_published_at}" "${PNPM_MINIMUM_RELEASE_AGE}" <<'NODE'
const published = Date.parse(process.argv[2]);
const minimumAge = Number(process.argv[3]);
const ageMinutes = (Date.now() - published) / 60000;
if (!Number.isFinite(published) || !Number.isFinite(ageMinutes) || ageMinutes < minimumAge) {
  console.error(`Vercel CLI release age ${ageMinutes}m is below ${minimumAge}m`);
  process.exit(1);
}
NODE

vercel_tool_dir="${tool_dir}/vercel"
mkdir -p "${vercel_tool_dir}"
cp tools/vercel-cli/package.json tools/vercel-cli/pnpm-lock.yaml "${vercel_tool_dir}/"
for config_key in minimumReleaseAgeExclude minimum-release-age-exclude; do
  config_value="$(corepack pnpm --dir "${vercel_tool_dir}" --ignore-workspace --registry=https://registry.npmjs.org config get "${config_key}" 2>/dev/null || true)"
  case "${config_value}" in
    ''|undefined|null) ;;
    *) echo "${config_key} is not permitted for the Vercel CLI tool environment" >&2; exit 1 ;;
  esac
done
node - "${vercel_tool_dir}/pnpm-lock.yaml" "${VERCEL_CLI_INTEGRITY}" <<'NODE'
const fs = require('fs');
const lock = fs.readFileSync(process.argv[2], 'utf8');
if (!lock.includes(`vercel@68.2.0:\n    resolution: {integrity: ${process.argv[3]}}`)) {
  console.error('Vercel CLI lockfile integrity does not match the approved artifact');
  process.exit(1);
}
const urls = lock.match(/https?:\/\/[^\s'\")]+/g) || [];
const alternate = urls.filter(url => !url.startsWith('https://registry.npmjs.org/'));
if (alternate.length) {
  console.error(`Alternate registry or tarball origin: ${alternate.join(', ')}`);
  process.exit(1);
}
NODE
corepack pnpm --dir "${vercel_tool_dir}" --ignore-workspace --registry=https://registry.npmjs.org --minimum-release-age "${PNPM_MINIMUM_RELEASE_AGE}" install --frozen-lockfile --ignore-scripts --prod
test -x "${vercel_tool_dir}/node_modules/.bin/vercel"
test "$("${vercel_tool_dir}/node_modules/.bin/vercel" --version | tail -n 1)" = "${VERCEL_CLI_VERSION}"
echo "VERCEL_BIN=${vercel_tool_dir}/node_modules/.bin/vercel" >> "${GITHUB_ENV}"
