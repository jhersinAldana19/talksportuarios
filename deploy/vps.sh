#!/usr/bin/env bash
# Despliegue de Talks Portuarios en la VPS de TECPORT, siguiendo el manual
# "vps-alojar-otro-proyecto". Ejecutar como academyadmin dentro de la carpeta del repo:
#
#   bash deploy/vps.sh primera-vez   # crea .env, base de datos, tablas, admin, build y arranque
#   bash deploy/vps.sh publicar      # crea talksportuarios.caddy, valida y recarga Caddy (HTTPS)
#   bash deploy/vps.sh actualizar    # después de `git pull`: respaldo, migraciones, build y arranque
#   bash deploy/vps.sh estado        # contenedores, recursos y prueba interna
set -euo pipefail
cd "$(dirname "$0")/.."

P=talksportuarios
DOMINIO=talksportuarios.com
IP_VPS=75.119.154.251
CADDY=tecport-academy-caddy-1
SITIO=/srv/edge/sites/$P.caddy
DC=(sudo docker compose)

paso() { printf '\n\033[1;34m==> %s\033[0m\n' "$*"; }
falla() { printf '\n\033[1;31mERROR: %s\033[0m\n' "$*" >&2; exit 1; }

capacidad() {
  paso "Capacidad de la VPS (manual, sección 2)"
  free -h
  df -h /
  local disponible_mb
  disponible_mb=$(free -m | awk '/^Mem:/ {print $7}')
  if [ "${disponible_mb:-0}" -lt 1500 ]; then
    falla "Hay menos de 1,5 GB de RAM disponible: el build de Next.js puede quedarse sin memoria. Revisa 'sudo docker stats --no-stream' antes de seguir."
  fi
}

crear_env() {
  if [ -f .env ]; then
    paso ".env ya existe: se usa el actual"
    return
  fi
  paso "Creando .env (contraseñas y secretos generados automáticamente)"
  local email nombre pass pass2
  read -rp "Correo del administrador del panel: " email
  read -rp "Nombre y apellido del administrador: " nombre
  while true; do
    read -rsp "Contraseña del administrador (mín. 10 caracteres, sin comillas simples): " pass; echo
    read -rsp "Repite la contraseña: " pass2; echo
    [ "$pass" = "$pass2" ] || { echo "No coinciden, otra vez."; continue; }
    [ "${#pass}" -ge 10 ] || { echo "Muy corta, otra vez."; continue; }
    case "$pass" in *"'"*) echo "Sin comillas simples, otra vez."; continue;; esac
    break
  done
  local dbpass secret
  dbpass=$(openssl rand -hex 24)
  secret=$(openssl rand -base64 32)
  umask 077
  cat > .env <<EOF
POSTGRES_USER=talks
POSTGRES_PASSWORD=$dbpass
POSTGRES_DB=talksportuarios
DATABASE_URL=postgresql://talks:$dbpass@db:5432/talksportuarios

AUTH_SECRET=$secret
AUTH_URL=https://$DOMINIO

ADMIN_EMAIL='$email'
ADMIN_NOMBRE='$nombre'
ADMIN_PASSWORD='$pass'
EOF
  chmod 600 .env
}

compilar_y_levantar() {
  paso "Levantando la base de datos del proyecto"
  "${DC[@]}" up -d --wait db

  paso "Construyendo la imagen de herramientas (dependencias, Prisma)"
  "${DC[@]}" --profile tools build tools

  paso "Aplicando migraciones (crea o actualiza las tablas)"
  "${DC[@]}" --profile tools run --rm tools

  paso "Cargando la nota de la visita al BAP Aguirre, si todavía no está"
  "${DC[@]}" --profile tools run --rm tools npx tsx prisma/cargar-noticia-aguirre.ts

  if [ "${1:-}" = "con-seed" ]; then
    paso "Cargando datos reales y creando el administrador (seed)"
    "${DC[@]}" --profile tools run --rm tools npx prisma db seed --config prisma7.config.ts
    sed -i "s/^ADMIN_PASSWORD=.*/ADMIN_PASSWORD=/" .env
    echo "ADMIN_PASSWORD borrada de .env (ya no hace falta)."
  fi

  paso "Compilando Next.js (usa la base de datos; puede tardar unos minutos)"
  "${DC[@]}" --profile tools run --rm tools sh deploy/build-next.sh

  paso "Empaquetando la imagen web y arrancando"
  "${DC[@]}" build web
  "${DC[@]}" up -d --wait web
  "${DC[@]}" ps
  prueba_interna
}

prueba_interna() {
  paso "Prueba interna desde Caddy (debe decir HTTP/1.1 200 OK)"
  sudo docker exec "$CADDY" wget -qS -O /dev/null "http://$P-web:3000/" 2>&1 | head -1
}

respaldo() {
  paso "Respaldo de la base de datos antes de migrar"
  mkdir -p ~/backups
  local archivo=~/backups/$P-$(date +%F-%H%M).dump
  "${DC[@]}" exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" -Fc "$POSTGRES_DB"' > "$archivo"
  echo "Respaldo: $archivo (cópialo fuera de la VPS de vez en cuando)"
}

publicar() {
  paso "Comprobando que $DOMINIO apunte a la VPS ($IP_VPS)"
  local ip
  ip=$(getent ahostsv4 "$DOMINIO" | awk 'NR==1 {print $1}')
  [ "$ip" = "$IP_VPS" ] || falla "$DOMINIO resuelve a '${ip:-nada}', no a $IP_VPS. Espera a que propague el DNS (no crear el .caddy antes: Let's Encrypt bloquea tras 5 fallos)."

  paso "Instalando $SITIO"
  sudo install -m 664 -g docker deploy/$P.caddy "$SITIO"

  paso "Validando la configuración de Caddy"
  if ! sudo docker exec "$CADDY" caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile; then
    sudo mv "$SITIO" "$SITIO.off"
    falla "Configuración inválida: se renombró a $P.caddy.off para no tumbar los demás sitios."
  fi

  paso "Recargando Caddy (sin cortar los demás sitios)"
  sudo docker exec "$CADDY" caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile

  paso "Esperando el certificado HTTPS"
  sleep 15
  curl -sI "https://$DOMINIO" | head -5 || true
  curl -sI "http://$DOMINIO" | head -3 || true
  curl -sI "https://www.$DOMINIO" | head -3 || true
  sudo docker logs --since 5m "$CADDY" 2>&1 | grep "$DOMINIO" | grep -i error || echo "Sin errores de certificado para $DOMINIO."
}

case "${1:-}" in
  primera-vez)
    capacidad
    crear_env
    compilar_y_levantar con-seed
    paso "Listo. Siguiente paso: bash deploy/vps.sh publicar"
    ;;
  actualizar)
    capacidad
    respaldo
    compilar_y_levantar
    sudo docker image prune -f
    paso "Actualizado."
    ;;
  publicar)
    publicar
    ;;
  estado)
    "${DC[@]}" ps
    sudo docker stats --no-stream
    free -h
    prueba_interna
    ;;
  *)
    sed -n '2,10p' "$0"
    exit 1
    ;;
esac
