FROM nginx:alpine

# Instalar envsubst para generar la configuración runtime
RUN apk add --no-cache gettext-envsubst

# Copiar aplicación Angular previamente compilada por GitHub Actions
COPY dist/Auth/browser/ /usr/share/nginx/html/

# Copiar script de generación de configuración
COPY docker-entrypoint.d/40-generate-config.sh /docker-entrypoint.d/40-generate-config.sh

RUN chmod +x /docker-entrypoint.d/40-generate-config.sh

# Configuración de Nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
