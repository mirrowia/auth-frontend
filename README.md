# Auth Frontend

Frontend del sistema centralizado de autenticación y autorización **Auth**, desarrollado por Mirrow con Angular.

La aplicación proporciona una interfaz para autenticar usuarios, administrar sesiones, recuperar contraseñas, seleccionar aplicaciones y gestionar usuarios del sistema de autenticación.

Forma parte de una solución de autenticación centralizada que permite integrar múltiples aplicaciones mediante un único servicio de identidad.

## Características

- Inicio de sesión de usuarios.
- Gestión de sesiones autenticadas.
- Autenticación mediante cookies HTTP.
- Renovación de tokens de acceso.
- Cierre de sesión.
- Selección de aplicaciones disponibles para cada usuario.
- Control de acceso basado en roles y aplicaciones.
- Recuperación y restablecimiento de contraseñas.
- Administración de usuarios.
- Cambio administrativo de contraseñas.
- Protección de rutas mediante guards.
- Configuración de direcciones de API y aplicaciones mediante un archivo externo.

## Tecnologías

| Tecnología | Versión |
|---|---|
| Angular | 22 |
| TypeScript | 6 |
| Node.js | 24 o compatible |
| pnpm | 11.5.1 |
| Tailwind CSS | 4 |
| RxJS | 7.8 |
| Vitest | 4 |
| jsdom | 28 |

## Arquitectura

El proyecto utiliza una organización modular que separa los servicios transversales de las funcionalidades de la aplicación.

```text
src/
└── app/
    ├── core/
    │   ├── guards/
    │   ├── interceptors/
    │   ├── models/
    │   └── services/
    │
    └── features/
        ├── admin/
        │   └── user/
        │
        ├── auth/
        │   ├── models/
        │   └── pages/
        │
        └── portal/
            └── pages/
```

### Core

Contiene los elementos compartidos por los distintos módulos.

- **Guards:** controlan el acceso a las rutas según el estado de autenticación y los roles del usuario.
- **Interceptors:** incorporan las credenciales de sesión a las solicitudes HTTP.
- **Models:** definen los modelos de datos de usuarios, aplicaciones, roles y autenticación.
- **Services:** centralizan la comunicación con el backend, la autenticación, la configuración y la gestión de usuarios.

### Features

#### Auth

Contiene las funcionalidades relacionadas con la autenticación:

- Inicio de sesión.
- Solicitud de recuperación de contraseña.
- Restablecimiento de contraseña.

#### Portal

Permite que un usuario autenticado consulte y seleccione las aplicaciones a las que tiene acceso.

#### Admin

Contiene las funcionalidades administrativas del sistema, incluyendo la gestión de usuarios y sus contraseñas.

El acceso a la administración está restringido a usuarios con el rol `SUPERADMIN` en la aplicación `AUTH`.

## Rutas principales

| Ruta | Descripción | Acceso |
|---|---|---|
| `/auth/login` | Inicio de sesión | Invitados |
| `/auth/password-recovery` | Solicitud de recuperación de contraseña | Público |
| `/auth/reset-password` | Restablecimiento de contraseña | Público |
| `/portal/applications` | Selección de aplicaciones | Autenticados |
| `/admin/users` | Administración de usuarios | `SUPERADMIN` |

Las funcionalidades se cargan de manera diferida (*lazy loading*) mediante las rutas de cada módulo.

## Autenticación y seguridad

La comunicación con el backend se realiza mediante `HttpClient` de Angular.

Las solicitudes utilizan `withCredentials: true`, permitiendo enviar las cookies de autenticación al servidor.

El frontend no necesita administrar directamente el almacenamiento de los tokens JWT: el backend gestiona las cookies de acceso y renovación.

### Guards

| Guard | Función |
|---|---|
| `authGuard` | Impide el acceso a usuarios sin una sesión autenticada. |
| `guestGuard` | Redirige al portal a los usuarios que ya tienen una sesión activa. |
| `roleGuard` | Verifica que el usuario tenga alguno de los roles permitidos para una aplicación determinada. |

La autorización definitiva debe realizarse siempre en el backend. Los guards del frontend son mecanismos de protección de navegación, no sustituyen los controles de seguridad del servidor.

## Configuración

La aplicación obtiene su configuración de un archivo externo llamado `config.json`, ubicado en la raíz del sitio web.

Esto permite cambiar las direcciones de los servicios y las aplicaciones sin necesidad de recompilar el frontend.

Ejemplo de estructura:

```json
{
  "apiUrl": "http://localhost:8080/api",
  "webUrl": "http://localhost:4200",
  "applications": {
    "PAGO_PROVEEDORES": "http://localhost:9200",
    "AUTH": "http://localhost:4200"
  }
}
```

Los valores son ilustrativos y deben reemplazarse por las direcciones correspondientes a cada entorno.

La aplicación carga este archivo mediante `ConfigService` antes de utilizar la configuración.

## Requisitos

- Node.js compatible con Angular 22.
- pnpm 11.5.1.
- Acceso al backend de autenticación.

## Instalación

Clonar el repositorio:

```bash
git clone https://github.com/mirrowia/auth-frontend.git
cd auth-frontend
```

Instalar las dependencias:

```bash
pnpm install
```

## Ejecución en desarrollo

Iniciar el servidor de desarrollo:

```bash
pnpm start
```

Por defecto, la aplicación estará disponible en:

```text
http://localhost:4200
```

## Compilación

Compilar para producción:

```bash
pnpm build
```

Compilar en modo desarrollo y observar cambios:

```bash
pnpm watch
```

## Testing

Ejecutar las pruebas:

```bash
pnpm test
```

El proyecto utiliza Vitest como motor de pruebas y jsdom como entorno de simulación del navegador.

## Integración con el backend

El frontend consume los endpoints del servicio centralizado de autenticación.

Entre las operaciones utilizadas se encuentran:

| Operación | Endpoint |
|---|---|
| Iniciar sesión | `POST /auth/login` |
| Consultar sesión | `GET /auth/session` |
| Obtener usuario autenticado | `GET /auth/me` |
| Renovar tokens | `POST /auth/refresh` |
| Cerrar sesión | `POST /auth/logout` |
| Seleccionar aplicación | `POST /auth/select-application` |
| Solicitar recuperación | `POST /auth/password-reset/request` |
| Confirmar recuperación | `POST /auth/password-reset/confirm` |
| Cambiar contraseña de usuario | `PATCH /auth/users/{id}/password` |

La URL base de estos endpoints se obtiene de `apiUrl` en `config.json`.

## Despliegue

El frontend puede desplegarse como una aplicación web estática utilizando un servidor web como Nginx.

El proceso general consiste en:

1. Instalar las dependencias.
2. Generar la compilación de producción.
3. Publicar el contenido generado en el servidor web.
4. Colocar `config.json` en la raíz del sitio publicado.
5. Configurar el servidor para servir la aplicación Angular y resolver correctamente las rutas del lado del cliente.
6. Configurar el backend para aceptar las solicitudes del frontend con credenciales y las políticas CORS correspondientes.

La configuración de `config.json` debe corresponder al entorno de destino.

## Repositorio

- GitHub: https://github.com/mirrowia/auth-frontend

## Proyecto relacionado

Este frontend forma parte del sistema centralizado de autenticación **Auth**.

- Backend: https://github.com/mirrowia/auth-backend

Ambos proyectos trabajan conjuntamente para proporcionar autenticación, gestión de sesiones y autorización de usuarios en múltiples aplicaciones.

## 👤 Autor

**Andres Isella** – Estudiante de Ingeniería en Sistemas – UTN Campana

Buenos Aires, Argentina