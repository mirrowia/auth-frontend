FROM nginx:alpine

# 1. Copiar el contenido de la carpeta donde están los archivos compilados de Angular
COPY dist/ /usr/share/nginx/html

# 2. Copiar configuración personalizada de Nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]