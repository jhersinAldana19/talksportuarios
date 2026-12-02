# Despliegue en la VPS de TECPORT (75.119.154.251)

Sigue el manual del administrador de la VPS: `vps-alojar-otro-proyecto.md`. Caddy de Academy recibe el tráfico y lo pasa a este proyecto por la red `tecport-edge`. Talks Portuarios tiene sus propios contenedores y su propia base PostgreSQL 18, en su red interna.

| Dato | Valor |
| --- | --- |
| `<p>` / `name:` | `talksportuarios` / `tecport-talksportuarios` |
| Carpeta | `/home/devacademy/talksportuarios` (usuario SSH `devacademy`, con sudo) |
| Alias en `tecport-edge` | `talksportuarios-web` |
| Puerto interno | `3000` (Next.js 16, standalone) |
| Sitio de Caddy | `/srv/edge/sites/talksportuarios.caddy` (copia de `deploy/talksportuarios.caddy`) |
| Dominios | `talksportuarios.com` y `www` (DNS en Contabo, `A` → 75.119.154.251) |

## Diferencia con la plantilla: el build necesita la base

Las páginas públicas se prerenderizan con datos de la BD (`cacheComponents` + `ensureStatic`), así que `next build` necesita la base encendida. `docker build` no puede verla, así que el proceso es este:

1. El servicio `tools`, que está en la red interna con `db`, ejecuta `deploy/build-next.sh`. El script compila y deja el servidor autónomo en `.build/standalone`.
2. La etapa `runtime` del `Dockerfile` solo empaqueta esa carpeta (`additional_contexts: nextbuild`) y corre como `node`.

`deploy/vps.sh` hace todo en orden.

## Primera vez

```bash
cd ~
git clone https://github.com/tecportglobal2026-bit/talksportuarios.git
cd talksportuarios
bash deploy/vps.sh primera-vez   # pide correo, nombre y contraseña del admin del panel
bash deploy/vps.sh publicar      # solo cuando talksportuarios.com ya resuelva a la VPS
```

El repo es público, así que no necesita deploy key. Si pasa a ser privado, sigue la sección 7, paso 2, del manual.

## Actualizar

```bash
cd ~/talksportuarios
git pull
bash deploy/vps.sh actualizar    # respaldo de la BD, migraciones, build y reinicio
```

## Aviso por correo de las consultas

Cada consulta del formulario de contacto se guarda en `/admin/consultas` y, si el SMTP está configurado, también se avisa por correo a `AVISO_CONSULTAS_A` (uno o varios, separados por coma). Se envía con una cuenta Gmail (gratis, con contraseña de aplicación). Variables en el `.env` de la VPS:

```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=<cuenta>@gmail.com
SMTP_PASS=<contraseña de aplicación de 16 letras>
AVISO_CONSULTAS_A=<correo que recibe los avisos>
```

Después de editar el `.env`: `sudo docker compose up -d web` (recrea el contenedor con las variables nuevas; no hace falta compilar). Si no llega, mirar `sudo docker compose logs web | grep correo`.

## Otros

- Estado: `bash deploy/vps.sh estado`
- Logs: `sudo docker compose logs -f --tail 100 web`
- Respaldos: `~/backups/talksportuarios-*.dump`. Cópialos fuera de la VPS.
- No usar `docker compose down -v`: borra la base de datos.
