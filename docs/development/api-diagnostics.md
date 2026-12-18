# Authenticated API diagnostics

Use this procedure for an explicitly approved, read-only authenticated API
diagnostic. It is designed to separate credential handling, request
construction, transport, authentication, authorization and endpoint behavior.

## Preflight

Before sending a provider request:

- Consult the provider's current documentation and record the endpoint, method,
  authentication scheme, required header name, credential scope and selected
  environment.
- Prefer one minimal read-only request. Do not add retries, sends, writes,
  audience access or unrelated diagnostics.
- Use a synthetic loopback control first when request construction or variable
  resolution is uncertain. The fixture must record the actual method, path and
  sanitized authentication-header classification it received.
- Keep the provider credential in an approved private secret store. Do not put
  it in a command argument, shell history, shared collection, repository file,
  screenshot, log or unredacted diagnostic artifact.

## Credential-safe cURL control

The following zsh-compatible pattern reuses cURL's stdin-header support. It
keeps the credential out of cURL arguments, disables the user's default cURL
configuration, bounds connection and total time, redacts verbose output before
it is displayed, and reports cURL's exit status separately from HTTP status.
For this bounded Brevo diagnostic, use only one of the two exact approved
endpoints shown in the validation case: the provider template endpoint for an
authorized provider request, or the IPv4 loopback fixture endpoint for a
synthetic control.

```zsh
(
set +x
API_ENDPOINT='https://api.brevo.com/v3/smtp/templates/9'

case "$API_ENDPOINT" in
  'https://api.brevo.com/v3/smtp/templates/9'|'http://127.0.0.1:4318/diagnostic') ;;
  *) printf 'endpoint_validation=failed\n' >&2; exit 2 ;;
esac

unset API_KEY
read -r -s API_KEY || { printf 'credential_input=failed\n' >&2; exit 2; }
printf '\n'
if [[ -z "${API_KEY//[[:space:]]/}" || "$API_KEY" == *$'\r'* || "$API_KEY" == *$'\n'* ]]; then
  unset API_KEY API_ENDPOINT
  printf 'credential_validation=failed\n' >&2
  exit 2
fi

printf 'api-key: %s\n' "$API_KEY" |
  curl -q \
    --header @- \
    --url "$API_ENDPOINT" \
    --connect-timeout 5 \
    --max-time 15 \
    --verbose \
    --output /dev/null \
    --write-out '\nSTATUS:%{http_code}\n' 2>&1 |
  awk '
    /^> GET / { print }
    /^> api-key:/ { print "> api-key: xxxxx"; next }
    /^< HTTP\// { print }
    /^< date:/ { print }
    /^< sib-request-id:/ { print }
    /^STATUS:/ { print }
    /^curl: / { print }
  '

# zsh pipestatus is printf, curl, awk for this pipeline.
curl_exit_status=${pipestatus[2]}
unset API_KEY API_ENDPOINT
printf 'curl_exit_status=%s\n' "$curl_exit_status"
if [ "$curl_exit_status" -ne 0 ]; then
  exit "$curl_exit_status"
fi
)
```

The loopback exception is exact: the fixture must be the process bound to
`127.0.0.1` on port `4318` and the `/diagnostic` path. Provider endpoints must
use the exact approved HTTPS literal in the validation case. `-q` is the
default-configuration isolation boundary; it prevents a user's `.curlrc` from
silently adding or replacing request behavior. `--header @-` reads the header
from stdin and does not put the credential in cURL's argument list. The `awk`
filter is the redaction boundary: do not insert `tee`, an unfiltered log, or
another observer before it. Keep the response body discarded unless a narrowly
approved body observation is necessary; sanitize it before it reaches a visible
or persistent channel.

For a Brevo control, the endpoint is
`https://api.brevo.com/v3/smtp/templates/9` and the documented header is
`api-key`. A response such as `authentication not found in headers` indicates
that the provider did not receive a usable authentication header. A response
such as `Key not found` is different evidence: it indicates that the request
reached the provider's authentication handling, while the credential was not
recognized. Neither response alone establishes the cause.

The subshell keeps the secret-bearing variables and tracing boundary local to
the diagnostic. Unsetting `API_KEY` before `read` also removes an inherited
export attribute; the newly read shell variable is not exported to cURL. The
validation removes all whitespace before checking emptiness, so whitespace-only
input is rejected. In zsh, `${pipestatus[2]}` is cURL's status for this
`printf | curl | awk` pipeline; `${pipestatus[1]}` is only `printf`'s status.
HTTP rejection is reported by `STATUS:` while cURL can still exit zero because
the transport succeeded. A nonzero cURL status indicates a transport or local
request failure and must be reported separately.

## Evidence record

Record only sanitized evidence:

- key name, masked identifier, creation timestamp, permission scope and status;
- request timestamp in UTC, endpoint and method;
- sanitized outgoing header classification;
- HTTP status, non-sensitive provider error and response classification;
- provider correlation or request ID;
- selected environment and client path;
- cleanup or retention state and remaining uncertainty.

Label each observation as one of:

- **configured** — the selected environment or saved request mapping;
- **transmitted** — sanitized client-side evidence that the request included
  the intended header;
- **received** — the loopback or provider evidence showing what arrived;
- **inferred** — a conclusion supported by, but not equivalent to, the direct
  observations.

Do not repeat a request merely because its outcome is inconvenient or
ambiguous. Reconcile the response, provider state and local construction first.
Follow the provider's requested diagnostic sequence exactly; an alternative
client is not equivalent unless the relevant variables and request structure
are controlled and the equivalence is established.
