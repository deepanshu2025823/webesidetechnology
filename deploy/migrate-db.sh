#!/usr/bin/env bash
# Moves the site's database from TiDB Cloud (Singapore) onto this VPS, next to
# the app. Every query used to cross the world; on the same box it takes a
# millisecond. TiDB itself is never changed, so `rollback` is always available.
#
#   ./migrate-db.sh rehearse   start MySQL, copy the data, compare every table. Live site untouched.
#   ./migrate-db.sh switch     fresh copy, compare again, then point the app at it.
#   ./migrate-db.sh rollback   point the app back at TiDB.
#   ./migrate-db.sh backup     one dump into backups/ (also what the nightly cron runs).
#
# Run from /opt/sahabindia as a user in the docker group.
set -euo pipefail
cd "${SAHAB_DIR:-/opt/sahabindia}"

MYSQL_IMAGE=mysql:8.4
DB_ENV=db.env
log() { printf '\n\033[1;34m== %s\033[0m\n' "$*"; }
die() { printf '\n\033[1;31mSTOP: %s\033[0m\n' "$*" >&2; exit 1; }

[ -f .env ] || die ".env not found - run this from /opt/sahabindia"
[ -f docker-compose.yml ] || die "docker-compose.yml not found"
grep -q "^  db:" docker-compose.yml || die "docker-compose.yml has no db service yet - install the new compose file first"

# TiDB credentials: from the saved copy once switched, otherwise from .env.
tidb_url() {
  if grep -q '^DATABASE_URL_TIDB=' .env; then grep '^DATABASE_URL_TIDB=' .env | head -1 | cut -d= -f2-
  else grep '^DATABASE_URL=' .env | head -1 | cut -d= -f2-; fi | sed -e 's/^"//' -e 's/"$//'
}

# Splits a mysql:// URL into an env file (password) and host/port/user/db.
split_url() {
  python3 - "$1" "$2" <<'PY'
import sys, urllib.parse
u = urllib.parse.urlparse(sys.argv[1])
open(sys.argv[2], "w").write(f"MYSQL_PWD={urllib.parse.unquote(u.password or '')}\n")
print(u.hostname, u.port or 3306, urllib.parse.unquote(u.username or ''), u.path.lstrip('/'))
PY
}

ensure_db() {
  if [ ! -f "$DB_ENV" ]; then
    log "Creating $DB_ENV with generated passwords"
    umask 077
    {
      echo "MYSQL_ROOT_PASSWORD=$(openssl rand -hex 24)"
      echo "MYSQL_DATABASE=sahabindia"
      echo "MYSQL_USER=sahab"
      echo "MYSQL_PASSWORD=$(openssl rand -hex 24)"
    } > "$DB_ENV"
  fi
  log "Starting MySQL"
  docker compose up -d db
  for _ in $(seq 1 90); do
    docker compose exec -T db sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" -e "select 1" "$MYSQL_DATABASE"' >/dev/null 2>&1 && { echo "MySQL ready"; return; }
    sleep 2
  done
  die "MySQL did not become ready - see: docker compose logs db"
}

copy_from_tidb() {
  local work; work=$(mktemp -d); trap 'rm -rf "$work"' RETURN
  read -r TH TP TU TDB < <(split_url "$(tidb_url)" "$work/tidb.env")
  log "Dumping TiDB ($TH / $TDB)"
  # No --single-transaction: TiDB has no SAVEPOINT. The site is small and the dump takes seconds.
  docker run --rm --env-file "$work/tidb.env" "$MYSQL_IMAGE" mysqldump -h "$TH" -P "$TP" -u "$TU" \
    --ssl-mode=REQUIRED --skip-lock-tables --set-gtid-purged=OFF --no-tablespaces --column-statistics=0 \
    --default-character-set=utf8mb4 --hex-blob "$TDB" > "$work/dump.sql"
  [ "$(grep -c '^CREATE TABLE' "$work/dump.sql")" -gt 50 ] || die "the dump looks incomplete"
  mkdir -p backups && cp "$work/dump.sql" "backups/tidb-$(date +%F-%H%M).sql"

  log "Loading into local MySQL (replacing what is there)"
  docker compose exec -T db sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" -e "DROP DATABASE IF EXISTS \`$MYSQL_DATABASE\`; CREATE DATABASE \`$MYSQL_DATABASE\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci; GRANT ALL ON \`$MYSQL_DATABASE\`.* TO \"$MYSQL_USER\"@\"%\";"' 2>/dev/null
  docker compose exec -T db sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE"' < "$work/dump.sql" 2>/dev/null

  log "Comparing every table"
  docker run --rm --env-file "$work/tidb.env" "$MYSQL_IMAGE" mysql -h "$TH" -P "$TP" -u "$TU" --ssl-mode=REQUIRED -N \
    -e "SELECT CONCAT('SELECT \"',table_name,'\", COUNT(*) FROM \`',table_name,'\`;') FROM information_schema.tables WHERE table_schema='$TDB'" "$TDB" > "$work/count.sql"
  docker run --rm -i --env-file "$work/tidb.env" "$MYSQL_IMAGE" mysql -h "$TH" -P "$TP" -u "$TU" --ssl-mode=REQUIRED -N "$TDB" < "$work/count.sql" | sort > "$work/tidb.counts"
  docker compose exec -T db sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" -N "$MYSQL_DATABASE"' < "$work/count.sql" 2>/dev/null | sort > "$work/local.counts"
  if diff "$work/tidb.counts" "$work/local.counts" > "$work/diff"; then
    echo "OK - $(wc -l < "$work/local.counts") tables, $(awk '{s+=$2} END {print s}' "$work/local.counts") rows, identical"
  else
    cat "$work/diff"; die "row counts differ - nothing was switched"
  fi
}

local_url() {
  # shellcheck disable=SC1090
  . "./$DB_ENV"
  echo "mysql://${MYSQL_USER}:${MYSQL_PASSWORD}@db:3306/${MYSQL_DATABASE}"
}

check_site() {
  for _ in $(seq 1 45); do
    code=$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:3001/ || true)
    [ "$code" = "200" ] && { echo "site answers 200"; return 0; }
    sleep 2
  done
  return 1
}

install_backup_cron() {
  local line="0 3 * * * cd /opt/sahabindia && ./migrate-db.sh backup >> backups/backup.log 2>&1"
  ( crontab -l 2>/dev/null | grep -v 'migrate-db.sh backup' ; echo "$line" ) | crontab -
  echo "nightly backup at 03:00 installed (keeps 14 days)"
}

case "${1:-}" in
  rehearse)
    ensure_db
    copy_from_tidb
    log "Rehearsal done. The live site still uses TiDB. When ready: ./migrate-db.sh switch"
    ;;

  switch)
    ensure_db
    copy_from_tidb
    log "Pointing the app at the local database"
    cp .env ".env.before-local-db.$(date +%F-%H%M)"
    if ! grep -q '^DATABASE_URL_TIDB=' .env; then
      grep '^DATABASE_URL=' .env | head -1 | sed 's/^DATABASE_URL=/DATABASE_URL_TIDB=/' >> .env
    fi
    python3 - "$(local_url)" <<'PY'
import sys
url = sys.argv[1]
lines = open(".env").read().splitlines()
out = [f'DATABASE_URL="{url}"' if l.startswith("DATABASE_URL=") else l for l in lines]
open(".env", "w").write("\n".join(out) + "\n")
PY
    docker compose up -d --force-recreate web
    if check_site; then
      install_backup_cron
      log "Done. The site now runs on the local database. TiDB is untouched; ./migrate-db.sh rollback switches back."
    else
      log "The site did not come up - rolling back"
      "$0" rollback
      die "switch failed and was rolled back; see: docker compose logs web"
    fi
    ;;

  rollback)
    grep -q '^DATABASE_URL_TIDB=' .env || die "no DATABASE_URL_TIDB saved - nothing to roll back to"
    cp .env ".env.before-rollback.$(date +%F-%H%M)"
    python3 - <<'PY'
lines = open(".env").read().splitlines()
tidb = next(l.split("=", 1)[1] for l in lines if l.startswith("DATABASE_URL_TIDB="))
out = [f"DATABASE_URL={tidb}" if l.startswith("DATABASE_URL=") else l for l in lines]
open(".env", "w").write("\n".join(out) + "\n")
PY
    docker compose up -d --force-recreate web
    check_site && log "Back on TiDB. (Anything saved while on the local database is only in the local database.)"
    ;;

  backup)
    mkdir -p backups
    f="backups/local-$(date +%F-%H%M).sql.gz"
    docker compose exec -T db sh -c 'mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" --single-transaction --no-tablespaces --set-gtid-purged=OFF --hex-blob "$MYSQL_DATABASE"' 2>/dev/null | gzip > "$f"
    find backups -name 'local-*.sql.gz' -mtime +14 -delete
    echo "$(date '+%F %T') backup written: $f ($(du -h "$f" | cut -f1))"
    ;;

  *)
    sed -n '2,12p' "$0"
    exit 1
    ;;
esac
