# Auth Frontend — Instrucciones para Claude Code

## 1. Descripción del proyecto

Frontend del sistema centralizado de autenticación.

- Nombre del proyecto Angular: `Auth`.
- Nombre del paquete: `Auth`.
- Framework: Angular 22.
- Lenguaje: TypeScript 6.
- Gestor de paquetes: pnpm 11.5.1.

## 2. Tecnologías

- Angular 22.
- TypeScript 6.0.2.
- RxJS 7.8.
- Tailwind CSS 4.1.12.
- Vitest 4.
- jsdom.
- Prettier 3.8.1.
- Node.js 24 para el entorno Docker.

Respetar las versiones y dependencias existentes. No incorporar librerías adicionales sin justificación y aprobación.

## 3. Arquitectura y organización

El código fuente se encuentra en `src/app`.

Se organiza en dos áreas principales:

### Core

Contiene funcionalidades compartidas de la aplicación:

- `core/guards`: protección de rutas.
- `core/interceptors`: interceptores HTTP.
- `core/models`: modelos compartidos.
- `core/services`: servicios compartidos.

### Features

Contiene las funcionalidades del sistema:

- `features/auth`: autenticación, login y recuperación de contraseña.
- `features/admin`: administración de usuarios.
- `features/portal`: selección de aplicaciones.

Las funcionalidades pueden organizarse internamente mediante:

- `components`: componentes reutilizables dentro de la funcionalidad.
- `pages`: páginas y vistas.
- `models`: modelos específicos de la funcionalidad.

Mantener esta separación y evitar trasladar responsabilidades entre módulos sin una justificación concreta.

## 4. Configuración de Angular y TypeScript

La configuración principal está en:

- `angular.json`
- `tsconfig.json`
- `tsconfig.app.json`
- `tsconfig.spec.json`

Características conocidas:

- Builder: `@angular/build:application`.
- Punto de entrada: `src/main.ts`.
- Estilos globales: `src/styles.css`.
- Prefijo de componentes: `app`.
- Configuración de producción como configuración predeterminada de build.
- Puerto de desarrollo: 4200.
- Tailwind CSS se importa desde `src/styles.css`.

Respetar las opciones de compilación y las verificaciones estrictas existentes en TypeScript y Angular.

No relajar las opciones de TypeScript para resolver errores sin analizar primero su causa.

## 5. Estilos y presentación

- Utilizar Tailwind CSS 4 para los estilos.
- Mantener coherencia con los estilos y componentes existentes.
- Evitar duplicar reglas CSS.
- No introducir otro framework de estilos sin autorización.
- Revisar el impacto visual de los cambios en los componentes relacionados.

## 6. Autenticación e integración con backend

El frontend consume el backend centralizado de Auth.

Al modificar autenticación, autorización, navegación o manejo de sesión:

- Inspeccionar los servicios, guards e interceptors existentes.
- Respetar el flujo de autenticación JWT.
- Mantener la compatibilidad con los contratos REST del backend.
- No duplicar lógica de autenticación en componentes.
- No almacenar ni exponer credenciales o secretos.
- No cambiar el comportamiento de sesión sin analizar sus consecuencias.

La configuración de entorno y las direcciones de los servicios deben respetar el mecanismo de configuración existente. No introducir URLs de producción directamente en los componentes o servicios.

## 7. Componentes y servicios

- Mantener los componentes enfocados en su responsabilidad.
- Centralizar las operaciones HTTP en los servicios correspondientes.
- Reutilizar modelos existentes.
- Evitar duplicar lógica entre funcionalidades.
- Respetar las convenciones de nombres y organización del proyecto.
- No realizar refactorizaciones generales cuando el requerimiento sea puntual.

Antes de introducir un nuevo componente o servicio, comprobar si ya existe uno que cumpla esa responsabilidad.

## 8. Pruebas y verificaciones

Los comandos disponibles están definidos en `package.json`:

- `pnpm build`: compila la aplicación.
- `pnpm test`: ejecuta las pruebas.
- `pnpm start`: inicia el servidor de desarrollo.
- `pnpm watch`: compila en modo observación.

El proyecto utiliza Vitest como infraestructura de pruebas.

Ejecutar las verificaciones pertinentes según el alcance del cambio.

No eliminar pruebas ni modificar configuraciones para ocultar errores.

Si una verificación falla por dependencias o servicios externos no disponibles, informar claramente la causa.

## 9. Docker y despliegue

El frontend se publica mediante GitHub Container Registry y se despliega en la infraestructura Viper.

Respetar el Dockerfile, la configuración de Nginx, los workflows y el mecanismo de despliegue existentes.

No modificar imágenes, workflows, configuración de infraestructura ni procedimientos de despliegue como parte de una tarea funcional sin autorización explícita.

## 10. Git y control de cambios

- Revisar `git status` antes de comenzar.
- No sobrescribir cambios existentes del usuario.
- Revisar `git diff` al finalizar.
- Explicar los archivos modificados y las consecuencias de los cambios.
- No realizar commits ni pushes sin autorización explícita.
- No ejecutar despliegues sin autorización explícita.

## 11. Flujo obligatorio de trabajo

Para cada tarea:

1. Analizar el problema y el código existente.
2. Identificar los archivos involucrados y sus dependencias.
3. Presentar un plan concreto de implementación.
4. Esperar aprobación explícita antes de modificar archivos.
5. Implementar exclusivamente los cambios aprobados.
6. Ejecutar las verificaciones pertinentes.
7. Revisar los cambios mediante `git diff`.
8. Explicar los resultados y cualquier limitación encontrada.

Si falta información importante, preguntar antes de asumir.

No modificar archivos cuando el usuario solicita solamente una explicación, diagnóstico o análisis.