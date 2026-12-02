FROM node:22-bookworm-slim AS frontend

WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY resources ./resources
COPY vite.config.js ./
COPY tsconfig.json ./
COPY components.json ./
RUN npm run build

FROM php:8.4-cli-bookworm

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    git unzip libzip-dev libonig-dev libxml2-dev libpq-dev libsqlite3-dev \
    && docker-php-ext-install pdo_mysql pdo_pgsql pgsql pdo_sqlite mbstring bcmath zip \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

COPY . .
COPY --from=frontend /app/public/build ./public/build

RUN composer install --no-dev --optimize-autoloader --no-interaction \
    && mkdir -p storage/framework/{cache,sessions,views} storage/logs bootstrap/cache \
    && chmod -R 775 storage bootstrap/cache

EXPOSE 8080

CMD ["sh", "-c", "rm -f public/hot; export APP_ENV=${APP_ENV:-production}; export APP_DEBUG=${APP_DEBUG:-false}; export LOG_CHANNEL=${LOG_CHANNEL:-stderr}; export SESSION_DRIVER=${SESSION_DRIVER:-file}; export CACHE_STORE=${CACHE_STORE:-file}; export QUEUE_CONNECTION=${QUEUE_CONNECTION:-sync}; if [ -n \"$MYSQLHOST\" ] && [ -z \"$DATABASE_URL\" ]; then export DB_CONNECTION=mysql DB_HOST=\"$MYSQLHOST\" DB_PORT=\"${MYSQLPORT:-3306}\" DB_DATABASE=\"$MYSQLDATABASE\" DB_USERNAME=\"$MYSQLUSER\" DB_PASSWORD=\"$MYSQLPASSWORD\"; fi; if [ -n \"$PGHOST\" ] && [ -z \"$DATABASE_URL\" ]; then export DB_CONNECTION=pgsql DB_HOST=\"$PGHOST\" DB_PORT=\"${PGPORT:-5432}\" DB_DATABASE=\"$PGDATABASE\" DB_USERNAME=\"$PGUSER\" DB_PASSWORD=\"$PGPASSWORD\"; fi; if [ -n \"$RAILWAY_PUBLIC_DOMAIN\" ]; then export APP_URL=\"https://$RAILWAY_PUBLIC_DOMAIN\"; fi; if [ -z \"$APP_KEY\" ]; then export APP_KEY=$(php artisan key:generate --show); fi; if [ \"${RUN_MIGRATIONS:-true}\" = \"true\" ]; then php artisan migrate --force --no-interaction || exit 1; fi; php artisan config:cache; php artisan route:cache; php artisan view:cache; php artisan serve --host=0.0.0.0 --port=${PORT:-8080}"]
