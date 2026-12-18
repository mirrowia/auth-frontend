# Marcas por cliente

El mismo frontend (y la misma imagen Docker) se usa para todos los clientes.
Lo único que cambia por cliente está en esta carpeta:

| Archivo       | Uso                                                     |
|---------------|---------------------------------------------------------|
| `brand.json`  | Nombre de la empresa, nombre de la aplicación y título |
| `theme.css`   | Variables de color (`--color-primary`, etc.)            |
| `favicon.ico` | Ícono de la pestaña del navegador                       |
| `logo.png`    | Logo del cliente                                        |

## Cómo se elige la marca

- **En el servidor:** variable de entorno `BRAND` del contenedor del frontend
  (por ejemplo `BRAND=bligraf` o `BRAND=bissio` en el `.env`).
  Al arrancar, `docker-entrypoint.d/30-select-brand.sh` copia
  `brands/$BRAND/` a `/brand/`. Si `BRAND` falta o no existe, el contenedor no arranca.
- **En desarrollo:** `pnpm start:bligraf` o `pnpm start:bissio` (`pnpm start` usa bligraf).

## Agregar un cliente nuevo

1. Copiar una carpeta existente, por ejemplo `brands/bligraf` → `brands/nuevo-cliente`.
2. Editar `brand.json` y `theme.css`, y reemplazar `favicon.ico` y `logo.png`.
3. En `angular.json`, copiar la configuración `bissio` (en `build` y en `serve`) con el nombre nuevo, y agregar `start:nuevo-cliente` en `package.json`.
4. En el servidor del cliente, definir `BRAND=nuevo-cliente`.
