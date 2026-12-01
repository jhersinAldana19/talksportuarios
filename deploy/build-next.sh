#!/bin/sh
# Compila Next.js dentro del contenedor `tools` (que ve la base de datos) y deja el
# servidor autónomo en /out/standalone (= .build/standalone en la VPS).
# Uso: sudo docker compose --profile tools run --rm tools sh deploy/build-next.sh
set -eu

npx next build

rm -rf /out/standalone
cp -r .next/standalone /out/standalone
cp -r .next/static /out/standalone/.next/static
cp -r public /out/standalone/public

echo "Build listo en .build/standalone"
