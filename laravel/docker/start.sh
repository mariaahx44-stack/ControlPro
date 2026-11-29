#!/bin/sh
set -eu
: "${APP_KEY:?Configura APP_KEY privada antes de iniciar}"
if [ -z "${APP_URL:-}" ] && [ -n "${RENDER_EXTERNAL_URL:-}" ]; then export APP_URL="$RENDER_EXTERNAL_URL"; fi
case "${PORT:-10000}" in *[!0-9]*|'') echo 'PORT inválido' >&2; exit 1;; esac
if [ "${DB_CONNECTION:-sqlite}" = 'pgsql' ]; then
  : "${DB_URL:?Configura DB_URL privada de PostgreSQL}"
  export DB_SSLMODE=require
else
  : "${PERSISTENT_DATA_PATH:?SQLite requiere un disco persistente montado}"
  if [ ! -d "$PERSISTENT_DATA_PATH" ]; then
    echo 'El disco persistente no está montado; no se creará una base efímera.' >&2
    exit 1
  fi
  export DB_CONNECTION=sqlite
  export DB_DATABASE="$PERSISTENT_DATA_PATH/controlpro.sqlite"
  if [ ! -f "$DB_DATABASE" ]; then touch "$DB_DATABASE"; fi
  chown www-data:www-data "$PERSISTENT_DATA_PATH" "$DB_DATABASE"
  chmod 750 "$PERSISTENT_DATA_PATH"
  chmod 640 "$DB_DATABASE"
fi
sed -i "s/^Listen .*/Listen ${PORT:-10000}/" /etc/apache2/ports.conf
sed -i "s/<VirtualHost \*:10000>/<VirtualHost *:${PORT:-10000}>/" /etc/apache2/sites-available/000-default.conf
php artisan config:clear
if [ -n "${DB_MIGRATION_URL:-}" ]; then
  DB_URL="$DB_MIGRATION_URL" php artisan migrate --force
else
  php artisan migrate --force
fi
if [ "${INITIAL_ADMIN_USERNAME:-}" != '' ]; then php artisan controlpro:inicializar; fi
php artisan config:cache
php artisan view:cache
exec apache2-foreground
