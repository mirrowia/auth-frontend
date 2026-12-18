#!/bin/bash
# ==============================================================================
# deploy-auth: despliega una imagen nueva del frontend o del backend de Auth,
# verifica que responda y, si falla, vuelve automáticamente a la anterior.
#
# Se instala con DOS nombres (el componente se deduce del nombre):
#   /usr/local/sbin/deploy-auth-frontend
#   /usr/local/sbin/deploy-auth-backend
#
# Lo que cambia por servidor/cliente se define en /etc/auth-deploy.conf
# (ver deploy/auth-deploy.conf.example y deploy/README.md).
#
# Uso: sudo deploy-auth-frontend ghcr.io/<org>/auth-frontend:sha-<40 hex>
# ==============================================================================
set -Eeuo pipefail

readonly CONF_FILE="/etc/auth-deploy.conf"

die() {
    echo "ERROR: $*" >&2
    exit 1
}

[[ $EUID -eq 0 ]] || die "Debe ejecutarse como root (sudo)."

# --- Componente ---------------------------------------------------------------
case "$(basename "$0")" in
    deploy-auth-frontend) COMPONENT="frontend" ;;
    deploy-auth-backend)  COMPONENT="backend" ;;
    *) die "Instalar como deploy-auth-frontend o deploy-auth-backend." ;;
esac

# --- Configuración del servidor -----------------------------------------------
# Solo root puede modificarla: de acá sale qué organización de GHCR está
# autorizada, no de lo que mande el CI.
[[ -f "$CONF_FILE" ]] || die "No existe $CONF_FILE."
[[ "$(stat -c '%u' "$CONF_FILE")" == "0" ]] || die "$CONF_FILE debe pertenecer a root."
conf_perm="$(stat -c '%a' "$CONF_FILE")"
(( (8#$conf_perm & 8#022) == 0 )) || die "$CONF_FILE no debe ser escribible por grupo ni por otros."

# shellcheck source=/dev/null
source "$CONF_FILE"

: "${GHCR_ORG:?Falta GHCR_ORG en $CONF_FILE}"
: "${RUNNER_DOCKER_CONFIG:?Falta RUNNER_DOCKER_CONFIG en $CONF_FILE}"
[[ "$GHCR_ORG" =~ ^[a-z0-9-]+$ ]] || die "GHCR_ORG debe estar en minúsculas (ej.: estudio-bissio)."

readonly APP_DIR="${APP_DIR:-/opt/docker/auth}"
readonly STATE_DIR="${STATE_DIR:-/var/lib/auth}"
readonly ENV_FILE="${APP_DIR}/.env"
readonly COMPOSE_FILE="${APP_DIR}/docker-compose.yaml"
export DOCKER_CONFIG="$RUNNER_DOCKER_CONFIG"

if [[ "$COMPONENT" == "frontend" ]]; then
    readonly REPO="auth-frontend"
    readonly SERVICE="${FRONTEND_SERVICE:-auth-frontend}"
    readonly IMAGE_VAR="FRONTEND_IMAGE"
    readonly HEALTH_URL="${FRONTEND_HEALTH_URL:-http://127.0.0.1:9100/}"
    readonly HEALTH_PATTERN='<html'
    readonly LEGACY_IMAGE="${FRONTEND_LEGACY_IMAGE:-}"
else
    readonly REPO="auth-backend"
    readonly SERVICE="${BACKEND_SERVICE:-auth-backend}"
    readonly IMAGE_VAR="BACKEND_IMAGE"
    readonly HEALTH_URL="${BACKEND_HEALTH_URL:-http://127.0.0.1:9180/actuator/health}"
    readonly HEALTH_PATTERN='"status":"UP"'
    readonly LEGACY_IMAGE="${BACKEND_LEGACY_IMAGE:-}"
fi

readonly IMAGE_RE="^ghcr\.io/${GHCR_ORG}/${REPO}:sha-[a-f0-9]{40}$"
readonly INITIAL_IMAGE="${REPO}:initial"
readonly CURRENT_FILE="${STATE_DIR}/current-${COMPONENT}-image"
readonly PREVIOUS_FILE="${STATE_DIR}/previous-${COMPONENT}-image"

compose() {
    docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" "$@"
}

write_state() {
    local target="$1"
    local value="$2"

    echo "$value" > "${target}.tmp"
    chmod 600 "${target}.tmp"
    chown root:root "${target}.tmp"
    mv "${target}.tmp" "$target"
}

set_image() {
    local image="$1"

    grep -q "^${IMAGE_VAR}=" "$ENV_FILE" ||
        die "No se encontró ${IMAGE_VAR} en ${ENV_FILE}."

    sed -i "s|^${IMAGE_VAR}=.*|${IMAGE_VAR}=${image}|" "$ENV_FILE"
}

is_valid_current() {
    local image="$1"

    [[ "$image" =~ $IMAGE_RE ]] && return 0
    [[ "$image" == "$INITIAL_IMAGE" ]] && return 0
    [[ -n "$LEGACY_IMAGE" && "$image" == "$LEGACY_IMAGE" ]] && return 0
    return 1
}

wait_healthy() {
    local i

    for i in {1..12}; do
        if curl -fsS "$HEALTH_URL" 2>/dev/null | grep -qi -- "$HEALTH_PATTERN"; then
            return 0
        fi

        sleep 5
    done

    return 1
}

rollback() {
    echo "Restaurando imagen anterior: $current_image" >&2

    set_image "$current_image"

    compose up -d --no-deps "$SERVICE" ||
        die "No se pudo recuperar el contenedor anterior."

    wait_healthy ||
        die "La imagen anterior tampoco superó el health check."

    echo "Rollback completado." >&2
}

# --- Validación de la imagen recibida -----------------------------------------
[[ $# -eq 1 ]] || die "Uso: $(basename "$0") ghcr.io/${GHCR_ORG}/${REPO}:sha-<commit>"

new_image="$1"

[[ "$new_image" =~ $IMAGE_RE ]] ||
    die "La imagen nueva no pertenece a ghcr.io/${GHCR_ORG}/${REPO} o su etiqueta no es válida."

install -d -o root -g root -m 700 "$STATE_DIR"

exec 9>"${STATE_DIR}/deploy-${COMPONENT}.lock"
flock -n 9 || die "Ya hay otro despliegue de ${COMPONENT} en curso."

cd "$APP_DIR"

configured_image="$(sed -n "s/^${IMAGE_VAR}=//p" "$ENV_FILE")"

# --- Primer uso: registrar la imagen que está corriendo como respaldo ----------
if [[ ! -s "$CURRENT_FILE" ]]; then
    if [[ -n "$LEGACY_IMAGE" && "$configured_image" == "$LEGACY_IMAGE" ]]; then
        docker image inspect "$LEGACY_IMAGE" >/dev/null 2>&1 ||
            die "No existe localmente la imagen de respaldo $LEGACY_IMAGE."
        initial="$LEGACY_IMAGE"
    else
        container_id="$(compose ps -q "$SERVICE")"
        [[ -n "$container_id" ]] ||
            die "No hay un contenedor de ${SERVICE} corriendo para tomar como respaldo inicial."

        running_image_id="$(docker inspect --format '{{.Image}}' "$container_id")"
        docker tag "$running_image_id" "$INITIAL_IMAGE"
        set_image "$INITIAL_IMAGE"
        initial="$INITIAL_IMAGE"
        echo "Respaldo inicial: la imagen en ejecución quedó etiquetada como $INITIAL_IMAGE"
    fi

    write_state "$CURRENT_FILE" "$initial"
    configured_image="$initial"
fi

current_image="$(<"$CURRENT_FILE")"

is_valid_current "$current_image" ||
    die "La imagen actual registrada ($current_image) no es válida."

[[ "$configured_image" == "$current_image" ]] ||
    die "${IMAGE_VAR} en .env ($configured_image) no coincide con ${CURRENT_FILE} ($current_image)."

if ! docker image inspect "$current_image" >/dev/null 2>&1; then
    [[ "$current_image" =~ $IMAGE_RE ]] ||
        die "No existe localmente la imagen de respaldo $current_image."

    docker pull "$current_image" ||
        die "No se pudo recuperar la imagen anterior desde GHCR."
fi

compose config --quiet ||
    die "La configuración actual de Docker Compose no es válida."

# --- Despliegue ---------------------------------------------------------------
echo "Descargando imagen nueva: $new_image"

docker pull "$new_image" ||
    die "No se pudo descargar la imagen nueva."

set_image "$new_image"

if ! compose config --quiet; then
    set_image "$current_image"
    die "La configuración nueva no es válida."
fi

if ! compose up -d --no-deps "$SERVICE"; then
    rollback
    exit 1
fi

if ! wait_healthy; then
    rollback
    exit 1
fi

write_state "$PREVIOUS_FILE" "$current_image"
write_state "$CURRENT_FILE" "$new_image"

echo "Despliegue exitoso: $new_image"
