FROM php:8.4-apache
RUN apt-get update && apt-get install -y --no-install-recommends libonig-dev libsqlite3-dev libpq-dev libzip-dev unzip \
    && docker-php-ext-install -j$(nproc) mbstring pdo_sqlite pdo_pgsql zip opcache \
    && a2enmod rewrite \
    && rm -rf /var/lib/apt/lists/*
COPY --from=composer:2 /usr/bin/composer /usr/local/bin/composer
WORKDIR /var/www/html
COPY . .
RUN mkdir -p storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs bootstrap/cache \
    && composer install --no-dev --prefer-dist --no-interaction --optimize-autoloader \
    && chown -R www-data:www-data storage bootstrap/cache \
    && chmod +x docker/start.sh
COPY docker/apache.conf /etc/apache2/sites-available/000-default.conf
ENV APP_ENV=production APP_DEBUG=false LOG_CHANNEL=stderr DB_CONNECTION=sqlite SESSION_SECURE_COOKIE=true PORT=10000
EXPOSE 10000
CMD ["/var/www/html/docker/start.sh"]
