#!/bin/sh
# Selecciona la marca del cliente al arrancar el contenedor.
# Copia /usr/share/nginx/html/brands/$BRAND/ a /usr/share/nginx/html/brand/,
# que es desde donde la app carga brand.json, theme.css, logo y favicon.
set -eu

HTML_DIR="/usr/share/nginx/html"
BRANDS_DIR="$HTML_DIR/brands"
TARGET_DIR="$HTML_DIR/brand"

DEFAULT_BRAND="mirrow"

if [ -z "${BRAND:-}" ]; then
  echo "AVISO: BRAND no está definida; se usa la marca predeterminada '$DEFAULT_BRAND'." >&2
  BRAND="$DEFAULT_BRAND"
fi

if [ ! -d "$BRANDS_DIR/$BRAND" ]; then
  echo "La marca '$BRAND' no existe. Marcas disponibles: $(ls "$BRANDS_DIR" | tr '\n' ' ')" >&2
  exit 1
fi

rm -rf "$TARGET_DIR"
cp -r "$BRANDS_DIR/$BRAND" "$TARGET_DIR"

echo "Marca seleccionada: $BRAND"
