#!/usr/bin/env bash
# Builds an upload-ready copy of the site in dist/excellence.
# Usage: ./deploy/build.sh
set -euo pipefail
cd "$(dirname "$0")/.."

OUT=dist/excellence
rm -rf dist && mkdir -p "$OUT"

npm ci --no-audit --no-fund
npm run build

# Copy the app without dev files, local data or secrets.
rsync -a ./ "$OUT"/ \
  --exclude '.git' --exclude 'node_modules' --exclude 'dist' --exclude 'tests' \
  --exclude '.env' --exclude 'database/database.sqlite' --exclude 'storage/logs/*.log' \
  --exclude 'storage/framework/sessions/*' --exclude 'storage/framework/views/*' \
  --exclude 'storage/framework/cache/data/*' --exclude 'storage/app/installed.lock' \
  --exclude 'public/uploads/*' --exclude 'public/hot' --exclude 'resources/js' \
  --exclude '.phpunit.result.cache' --exclude 'deploy/build.sh'

( cd "$OUT" && composer install --no-dev --optimize-autoloader --no-interaction --quiet )

cp deploy/htaccess-root "$OUT/.htaccess"
cp deploy/env.production.example "$OUT/.env.example"
mkdir -p "$OUT/public/uploads" "$OUT/storage/framework/"{sessions,views,cache/data} "$OUT/storage/logs"
printf '*\n!.gitignore\n' > "$OUT/public/uploads/.gitignore"


echo "Ready: $OUT ($(find "$OUT" -type f | wc -l) files). Upload its contents to htdocs with FileZilla (see DEPLOYMENT.md)."
echo "APP_KEY for the server .env: $(php artisan key:generate --show)"
