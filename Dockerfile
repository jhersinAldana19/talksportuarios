# Imagen de Talks Portuarios para la VPS de TECPORT (manual "vps-alojar-otro-proyecto", sección 4).
#
# Ojo: `next build` necesita la base de datos (las páginas públicas se prerenderizan con
# datos de la BD). Por eso el build de Next.js NO se hace aquí, sino en el servicio
# `tools` (que sí ve la base) con deploy/build-next.sh, y la etapa `runtime` solo empaqueta
# el resultado desde el contexto adicional `nextbuild` (carpeta .build/). Ver deploy/README-VPS.md.

# ─── deps: dependencias completas (incluye prisma, tsx y next para compilar) ───
FROM node:24-bookworm-slim AS deps
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
# Prisma necesita openssl para su motor de migraciones.
RUN apt-get update \
 && apt-get install -y --no-install-recommends openssl ca-certificates \
 && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# ─── tools: migraciones, seed y build de Next.js (corre con la BD disponible) ───
FROM deps AS tools
COPY . .
# prisma7.config.ts usa env("DATABASE_URL"), que exige la variable aunque `generate` no se
# conecte. Valor de relleno solo para este paso (no queda en la imagen); la URL real llega
# en ejecución por env_file (.env).
RUN DATABASE_URL="postgresql://build:build@localhost:5432/build" \
    npx prisma generate --config prisma7.config.ts
CMD ["npx", "prisma", "migrate", "deploy", "--config", "prisma7.config.ts"]

# ─── runtime: solo el servidor autónomo de Next.js, con usuario sin privilegios ───
FROM node:24-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3000
# `nextbuild` = carpeta .build/ generada por deploy/build-next.sh (compose.yaml → additional_contexts).
COPY --from=nextbuild --chown=node:node standalone/ ./
USER node
EXPOSE 3000
CMD ["node", "server.js"]
