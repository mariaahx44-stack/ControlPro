#!/bin/sh
set -eu
: "${APP_KEY:?Configura APP_KEY privada antes de iniciar}"
: "${PERSISTENT_DATA_PATH:?Configura PERSISTENT_DATA_PATH con el disco persistente montado}"
case "${PORT:-10000}" in *[!0-9]*|'') echo 'PORT inválido' >&2; exit 1;; esac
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
sed -i "s/^Listen .*/Listen ${PORT:-10000}/" /etc/apache2/ports.conf
sed -i "s/<VirtualHost \*:10000>/<VirtualHost *:${PORT:-10000}>/" /etc/apache2/sites-available/000-default.conf
php artisan migrate --force
php artisan config:cache
php artisan view:cache
exec apache2-foreground
