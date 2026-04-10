#!/usr/bin/env bash

set -Eeuo pipefail

ROOT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

PHP_BIN="${PHP_BIN:-/opt/cpanel/ea-php83/root/usr/bin/php}"
COMPOSER_BIN="${COMPOSER_BIN:-/opt/cpanel/composer/bin/composer}"
NPM_BIN="${NPM_BIN:-npm}"
MIGRATIONS_MODE="${MIGRATIONS_MODE:-auto}" # auto|always|never
SKIP_BUILD="${SKIP_BUILD:-false}"

usage() {
  cat <<'EOF'
Usage: ./deploy-production.sh [options]

Options:
  --php-bin <path>        PHP binary path (default: /opt/cpanel/ea-php83/root/usr/bin/php)
  --composer-bin <path>   Composer binary path (default: /opt/cpanel/composer/bin/composer)
  --npm-bin <path>        npm binary path (default: npm)
  --skip-build            Skip npm dependency install and npm run build
  --migrations <mode>     Migration mode: auto | always | never (default: auto)
  -h, --help              Show this help

Environment variable overrides:
  PHP_BIN, COMPOSER_BIN, NPM_BIN, SKIP_BUILD, MIGRATIONS_MODE
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --php-bin)
      PHP_BIN="$2"
      shift 2
      ;;
    --composer-bin)
      COMPOSER_BIN="$2"
      shift 2
      ;;
    --npm-bin)
      NPM_BIN="$2"
      shift 2
      ;;
    --skip-build)
      SKIP_BUILD="true"
      shift
      ;;
    --migrations)
      MIGRATIONS_MODE="$2"
      shift 2
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      usage
      exit 1
      ;;
  esac
done

if [[ ! -x "$PHP_BIN" ]]; then
  echo "PHP binary not executable: $PHP_BIN" >&2
  exit 1
fi

if [[ "$MIGRATIONS_MODE" != "auto" && "$MIGRATIONS_MODE" != "always" && "$MIGRATIONS_MODE" != "never" ]]; then
  echo "Invalid --migrations mode: $MIGRATIONS_MODE (expected auto|always|never)" >&2
  exit 1
fi

if [[ "$SKIP_BUILD" != "true" && "$SKIP_BUILD" != "false" ]]; then
  echo "Invalid SKIP_BUILD value: $SKIP_BUILD (expected true|false)" >&2
  exit 1
fi

run() {
  echo ""
  echo "==> $*"
  "$@"
}

resolve_composer_cmd() {
  if [[ ! -e "$COMPOSER_BIN" ]]; then
    echo "Composer binary not found: $COMPOSER_BIN" >&2
    exit 1
  fi

  if "$COMPOSER_BIN" --version >/dev/null 2>&1; then
    COMPOSER_CMD=("$COMPOSER_BIN")
    return
  fi

  if "$PHP_BIN" "$COMPOSER_BIN" --version >/dev/null 2>&1; then
    COMPOSER_CMD=("$PHP_BIN" "$COMPOSER_BIN")
    return
  fi

  echo "Unable to execute composer using either '$COMPOSER_BIN' or '$PHP_BIN $COMPOSER_BIN'." >&2
  exit 1
}

ensure_gallery_link() {
  mkdir -p ../gallery
  ln -snf ../../gallery public/gallery
}

resolve_composer_cmd

run "${COMPOSER_CMD[@]}" install --no-dev --optimize-autoloader --no-interaction
ensure_gallery_link

if [[ "$SKIP_BUILD" == "true" ]]; then
  echo ""
  echo "==> Skipping frontend build"
else
  if ! command -v "$NPM_BIN" >/dev/null 2>&1; then
    echo "npm binary not found: $NPM_BIN" >&2
    exit 1
  fi

  if [[ -f package-lock.json ]]; then
    run "$NPM_BIN" ci --no-fund --no-audit
  else
    run "$NPM_BIN" install --no-fund --no-audit
  fi

  run "$NPM_BIN" run build
fi

run "$PHP_BIN" artisan optimize:clear --no-interaction

run_migrations="no"

if [[ "$MIGRATIONS_MODE" == "always" ]]; then
  run_migrations="yes"
elif [[ "$MIGRATIONS_MODE" == "auto" ]]; then
  echo ""
  echo "==> Checking for pending migrations"
  pending_output="$("$PHP_BIN" artisan migrate:status --pending --no-ansi --no-interaction || true)"
  echo "$pending_output"

  if echo "$pending_output" | grep -Eq '^\s*\|'; then
    run_migrations="yes"
  fi
fi

if [[ "$run_migrations" == "yes" ]]; then
  run "$PHP_BIN" artisan migrate --force --seed --no-interaction
else
  echo ""
  echo "==> Skipping migrations (mode: $MIGRATIONS_MODE)"
fi

run "$PHP_BIN" artisan config:cache --no-interaction
run "$PHP_BIN" artisan route:cache --no-interaction
run "$PHP_BIN" artisan view:cache --no-interaction

echo ""
echo "Admin deployment steps completed."
