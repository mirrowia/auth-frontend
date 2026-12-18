#!/bin/sh
set -eu

TEMPLATE="/usr/share/nginx/html/config.template.json"
OUTPUT="/usr/share/nginx/html/config.json"

: "${API_URL:?Falta definir API_URL}"
: "${WEB_URL:?Falta definir WEB_URL}"
: "${PAGO_PROVEEDORES_URL:?Falta definir PAGO_PROVEEDORES_URL}"
: "${AUTH_URL:?Falta definir AUTH_URL}"

# Opcional: API de Pago de Proveedores (termina en /api). El portal la usa solo
# para leer sus novedades (GET /release-notes). Si falta, no se muestra el aviso
# de novedades de esa aplicación, pero el portal funciona igual.
: "${PAGO_PROVEEDORES_API_URL:=}"
export PAGO_PROVEEDORES_API_URL

envsubst '${API_URL} ${WEB_URL} ${PAGO_PROVEEDORES_URL} ${AUTH_URL} ${PAGO_PROVEEDORES_API_URL}' \
  < "$TEMPLATE" > "$OUTPUT"

echo "Configuración runtime generada correctamente."
