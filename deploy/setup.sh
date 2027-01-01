#!/usr/bin/env bash
set -euo pipefail
set +x
cd "$(dirname "$0")"
umask 077
command -v openssl >/dev/null
docker compose version >/dev/null
docker info >/dev/null
domain="${1:-}"
if [[ ! "$domain" =~ ^[A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?(\.[A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?)+$ ]]; then
  echo 'Pass the clinic hostname without a scheme, port or path.' >&2
  exit 1
fi
mkdir -p private
chmod 700 private
if [[ -f private/site.env ]]; then
  grep -Fxq "CLINIC_DOMAIN=$domain" private/site.env || { echo "Different clinic domain already configured" >&2; exit 1; }
else
  printf 'CLINIC_DOMAIN=%s\n' "$domain" > private/site.env
fi
export CLINIC_DOMAIN="$domain"
if [[ ! -f private/mysql-root ]]; then
  [[ ! -f private/installed ]] || { echo "Restore the original database secret first" >&2; exit 1; }
  (set -C; openssl rand -hex 32 > private/mysql-root)
  # The bind-mounted secret must be readable by container users.
  # Only the installer account can traverse the private host directory.
  chmod 444 private/mysql-root
fi
[[ -s private/mysql-root ]] || { echo "Empty database secret" >&2; exit 1; }
compose() { docker compose --env-file private/site.env -f compose.yaml "$@"; }
compose --profile setup config --quiet
compose build app
compose up -d --wait mysql
if [[ ! -e private/installed ]]; then
  read -r -s -p 'New clinic owner password (12+ characters, at most 72 bytes) > ' password
  printf '\n'
  read -r -s -p 'Confirm password > ' confirm
  printf '\n'
  if [[ "$password" != "$confirm" || ${#password} -lt 12 ]] || (( $(printf '%s' "$password" | wc -c) > 72 )); then
    echo 'Passwords must match and meet the length requirements.' >&2
    exit 1
  fi
  printf '%s' "$password" | compose run --rm --no-deps -T install node online/start.js install fresh
  unset password confirm
  touch private/installed
else
  compose run --rm --no-deps -T install
fi
compose up -d --wait app edge
printf 'Check https://%s/healthz and https://%s/login before use.\n' "$domain" "$domain"
