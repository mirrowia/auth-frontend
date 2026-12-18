#!/bin/sh
# Selecciona la marca del cliente al arrancar el contenedor.
# Copia /usr/share/nginx/html/brands/$BRAND/ a /usr/share/nginx/html/brand/,
# que es desde donde la app carga brand.json, theme.css, logo y favicon.
set -eu

HTML_DIR="/usr/share/nginx/html"
BRANDS_DIR="$HTML_DIR/brands"
TARGET_DIR="$HTML_DIR/brand"

: "${BRAND:?Falta definir BRAND (marcas disponibles: $(ls "$BRANDS_DIR" | tr '\n' ' '))}"

if [ ! -d "$BRANDS_DIR/$BRAND" ]; then
  echo "La marca '$BRAND' no existe. Marcas disponibles: $(ls "$BRANDS_DIR" | tr '\n' ' ')" >&2
  exit 1
fi

rm -rf "$TARGET_DIR"
cp -r "$BRANDS_DIR/$BRAND" "$TARGET_DIR"

echo "Marca seleccionada: $BRAND"
