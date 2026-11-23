# ============================================================
# Etapa 1: Compilación de Angular
# ============================================================
FROM node:24-alpine AS build

WORKDIR /app

RUN corepack enable
RUN corepack prepare pnpm@11.5.1 --activate

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

RUN pnpm install --frozen-lockfile

COPY . .

RUN pnpm exec ng build --configuration production

# ============================================================
# Etapa 2: Servidor Nginx
# ============================================================
FROM nginx:alpine

# Instalar envsubst para generar la configuración runtime
RUN apk add --no-cache gettext-envsubst

# Copiar aplicación Angular compilada
COPY dist/Auth/browser/ /usr/share/nginx/html/

# Copiar script de generación de configuración
COPY docker-entrypoint.d/40-generate-config.sh /docker-entrypoint.d/40-generate-config.sh

RUN chmod +x /docker-entrypoint.d/40-generate-config.sh

# Configuración de Nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
