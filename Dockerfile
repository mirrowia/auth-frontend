FROM nginx:alpine

# Instalar envsubst para generar la configuración runtime
RUN apk add --no-cache gettext-envsubst

# Copiar aplicación Angular previamente compilada por GitHub Actions
COPY dist/Auth/browser/ /usr/share/nginx/html/

# Copiar scripts de arranque (selección de marca y configuración runtime)
COPY docker-entrypoint.d/ /docker-entrypoint.d/

RUN chmod +x /docker-entrypoint.d/*.sh \
    && rm -rf /usr/share/nginx/html/brand

# Configuración de Nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
