#!/bin/sh
set -eu

TEMPLATE="/usr/share/nginx/html/config.template.json"
OUTPUT="/usr/share/nginx/html/config.json"

: "${API_URL:?Falta definir API_URL}"
: "${WEB_URL:?Falta definir WEB_URL}"
: "${PAGO_PROVEEDORES_URL:?Falta definir PAGO_PROVEEDORES_URL}"
: "${AUTH_URL:?Falta definir AUTH_URL}"

envsubst '${API_URL} ${WEB_URL} ${PAGO_PROVEEDORES_URL} ${AUTH_URL}' \
  < "$TEMPLATE" > "$OUTPUT"

echo "Configuración runtime generada correctamente."
