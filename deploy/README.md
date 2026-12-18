# Despliegue en servidores de clientes

El CI no ejecuta Docker directamente. Llama a un script instalado en el servidor:

```
sudo /usr/local/sbin/deploy-auth-frontend ghcr.io/<org>/auth-frontend:sha-<commit>
sudo /usr/local/sbin/deploy-auth-backend  ghcr.io/<org>/auth-backend:sha-<commit>
```

El script (`deploy-auth.sh`, el mismo para frontend y backend):

1. Acepta solo imágenes `ghcr.io/<GHCR_ORG>/auth-*:sha-<40 hex>` de la organización configurada en el servidor.
2. Evita dos despliegues simultáneos (`flock`).
3. Registra la versión actual en `/var/lib/auth/` para poder volver atrás.
4. Descarga la imagen nueva, actualiza `FRONTEND_IMAGE` / `BACKEND_IMAGE` en `.env` y recrea **solo** ese servicio.
5. Hace health check (frontend: HTML en `:9100`; backend: `"status":"UP"` en `:9180/actuator/health`).
6. Si falla, vuelve automáticamente a la imagen anterior y el CI termina en error.

> El archivo es idéntico en los repos `auth-frontend` y `auth-backend`. Si lo cambiás, copialo al otro.

## Instalación en un servidor (una sola vez)

Requisitos: el `docker-compose.yaml` del servidor usa `image: ${FRONTEND_IMAGE}` e
`image: ${BACKEND_IMAGE}`, y esas variables existen en `/opt/docker/auth/.env`.

```bash
# 1. Script (un archivo, dos nombres)
sudo install -o root -g root -m 755 deploy-auth.sh /usr/local/sbin/deploy-auth-frontend
sudo install -o root -g root -m 755 deploy-auth.sh /usr/local/sbin/deploy-auth-backend

# 2. Configuración del servidor (partir de auth-deploy.conf.example)
sudo install -o root -g root -m 644 auth-deploy.conf.example /etc/auth-deploy.conf
sudo nano /etc/auth-deploy.conf

# 3. Permiso para que el runner ejecute SOLO estos dos scripts
#    (reemplazar <usuario-runner>; se ve con: ps -o user= -p "$(pgrep -f Runner.Listener)")
echo '<usuario-runner> ALL=(root) NOPASSWD: /usr/local/sbin/deploy-auth-frontend, /usr/local/sbin/deploy-auth-backend' \
  | sudo tee /etc/sudoers.d/auth-deploy
sudo chmod 440 /etc/sudoers.d/auth-deploy
sudo visudo -c

# 4. Marca del frontend en /opt/docker/auth/.env
#    BRAND=bligraf   (o bissio)
```

> **Importante:** `BRAND` tiene que llegar al contenedor del frontend.
> - Si el servicio `auth-frontend` del compose usa `env_file: [.env]`, alcanza con el `.env`.
> - Si usa `environment:` con una lista de variables (como en Viper), hay que agregar
>   `BRAND: ${BRAND:?BRAND no definido}` a esa lista.
>
> Verificar con `docker exec auth-frontend printenv BRAND`. Sin `BRAND`, el frontend usa la marca Mirrow.

### Novedades de Pago de Proveedores: `PAGO_PROVEEDORES_API_URL`

El portal lee las novedades de cada aplicación desde su backend (`GET <api>/release-notes`,
público). Para Pago de Proveedores necesita la URL de su API, terminada en `/api`:

```bash
# /opt/docker/auth/.env
PAGO_PROVEEDORES_API_URL=https://<dominio-pago-proveedores>/api
```

> Igual que `BRAND`, tiene que llegar al contenedor del frontend (`env_file` o agregarla a
> `environment:`). Es opcional: si falta, el portal funciona igual pero no muestra el aviso
> de novedades de Pago de Proveedores. Verificar con
> `docker exec auth-frontend cat /usr/share/nginx/html/config.json`.

En el primer despliegue, el script toma la imagen que está corriendo, la etiqueta
como `auth-frontend:initial` / `auth-backend:initial` y la usa como respaldo.

## Configuración por cliente

| | Bligraf | Estudio Bissio (Viper) |
|---|---|---|
| `GHCR_ORG` | `bligraf` | `estudio-bissio` |
| `BACKEND_SERVICE` | `auth-backend` | `auth-api` |
| `FRONTEND_LEGACY_IMAGE` | — | `auth-frontend:pre-ghcr` |
| `BACKEND_LEGACY_IMAGE` | — | `auth-auth-api` |
| `BRAND` en `.env` | `bligraf` | `bissio` |
| Variable `DEPLOY_RUNNER_LABEL` en GitHub | `bligraf` | `viper-deploy` |

## Volver atrás a mano

```bash
sudo cat /var/lib/auth/previous-frontend-image
sudo /usr/local/sbin/deploy-auth-frontend "$(sudo cat /var/lib/auth/previous-frontend-image)"
```

(Funciona si la versión anterior es una imagen `sha-…`; si es la de respaldo inicial,
editar `FRONTEND_IMAGE` en `.env` y ejecutar `docker compose up -d --no-deps auth-frontend`.)
