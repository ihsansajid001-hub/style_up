FROM php:8.3-apache

RUN apt-get update && apt-get install -y --no-install-recommends libpq-dev \
    && rm -rf /var/lib/apt/lists/* \
    && docker-php-ext-install pdo_pgsql opcache \
    && a2enmod rewrite headers \
    && mv "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"

# Keeps compiled PHP in memory. Reading files from a Windows folder is slow inside Docker,
# so files are only checked for changes every 2 seconds.
COPY docker-php.ini "$PHP_INI_DIR/conf.d/styleup.ini"
