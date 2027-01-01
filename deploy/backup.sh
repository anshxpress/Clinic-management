#!/usr/bin/env bash
set -euo pipefail
set +x
cd "$(dirname "$0")"
umask 077
command -v gzip >/dev/null
command -v tar >/dev/null
command -v sha256sum >/dev/null
docker compose version >/dev/null
docker info >/dev/null
[[ -f private/site.env && -s private/mysql-root ]] || { echo "Missing deploy/private configuration" >&2; exit 1; }
root="${1:-private/backups}"
mkdir -p "$root"
chmod 700 "$root"
stamp="$(date -u +%Y%m%dT%H%M%SZ)"
dest="${root%/}/clinic-${stamp}"
mkdir "$dest"
chmod 700 "$dest"
compose() { docker compose --env-file private/site.env -f compose.yaml "$@"; }

compose exec -T mysql sh -eu -c '
  cnf="$(mktemp)"
  trap "rm -f \"$cnf\"" EXIT
  chmod 600 "$cnf"
  printf "[client]\nuser=root\npassword=%s\n" "$(cat /run/secrets/mysql_root)" > "$cnf"
  mysqldump --defaults-extra-file="$cnf" --single-transaction --quick --no-tablespaces --skip-triggers --set-gtid-purged=OFF --hex-blob clinic
' | gzip -9 > "$dest/database.sql.gz"

compose run --rm --no-deps -T --user 0 --entrypoint tar app -C /app/uploads -czf - . > "$dest/files.tar.gz"

mkdir "$dest/private"
chmod 700 "$dest/private"
for name in site.env mysql-root installed; do
  if [[ -f "private/$name" ]]; then
    cp -p "private/$name" "$dest/private/$name"
  fi
done

[[ -s "$dest/database.sql.gz" && -s "$dest/files.tar.gz" ]] || { echo "Empty backup archive" >&2; exit 1; }
gzip -t "$dest/database.sql.gz"
gzip -dc "$dest/database.sql.gz" | grep -q "clinic_installation" || { echo "Database dump missing installation marker" >&2; exit 1; }
tar -tzf "$dest/files.tar.gz" >/dev/null
tar -tzf "$dest/files.tar.gz" | grep -qxE '(\./)?\.clinic\.json' || { echo "Uploads archive missing .clinic.json" >&2; exit 1; }

(
  cd "$dest"
  find . -type f ! -name SHA256SUMS | sort | xargs sha256sum > SHA256SUMS
  sha256sum -c SHA256SUMS >/dev/null
)

printf 'Backup verified at %s\n' "$dest"
