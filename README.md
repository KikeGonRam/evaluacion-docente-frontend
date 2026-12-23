# Evaluación Docente — Frontend (SED · UTVT)

Interfaz web del **Sistema de Evaluación Docente** de la Universidad Tecnológica del Valle de Toluca. Construida en **Next.js 16** y **Tailwind CSS v4**, consume la API en **Java / Spring Boot** para gestionar docentes, estudiantes, cuestionarios y evaluaciones.

[![CI](https://github.com/KikeGonRam/evaluacion-docente-frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/KikeGonRam/evaluacion-docente-frontend/actions/workflows/ci.yml)
[![Seguridad](https://github.com/KikeGonRam/evaluacion-docente-frontend/actions/workflows/security.yml/badge.svg)](https://github.com/KikeGonRam/evaluacion-docente-frontend/actions/workflows/security.yml)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06B6D4?logo=tailwindcss&logoColor=white)

[Demo](https://evaluacion-docente-frontend.vercel.app) · [Backend](https://github.com/KikeGonRam/evaluacion-docente-api) · [Seguridad](SECURITY.md)

## Características

| Área | Qué ofrece |
| --- | --- |
| Dashboard | Métricas clave e indicadores de tendencia. |
| Analítica | Gráficas de rendimiento y calidad académica. |
| Gestión | Docentes, estudiantes, cuestionarios y aplicaciones de evaluación. |
| Feedback | Componente `ActionFeedback` con animaciones de éxito y error. |
| Identidad | Paleta institucional UTVT (verde y dorado). |

## Arquitectura

El frontend (Next.js) consume la API REST de Spring Boot. La ruta
`app/backend/[...path]/route.ts` actúa como proxy hacia el backend, sin exponer su URL
al navegador.

```
app/
├── page.tsx                    # Inicio
├── dashboard/page.tsx          # Métricas y analítica
├── docentes/page.tsx           # Gestión de docentes
├── estudiantes/page.tsx        # Gestión de estudiantes
├── cuestionarios/page.tsx      # Cuestionarios
├── evaluaciones/page.tsx       # Aplicaciones de evaluación
└── backend/[...path]/route.ts  # Proxy a la API Spring Boot
```

## Puesta en marcha

Requiere la API de Spring Boot en ejecución (por defecto en el puerto `8080`).

```bash
git clone https://github.com/KikeGonRam/evaluacion-docente-frontend.git
cd evaluacion-docente-frontend
npm install
npm run dev
```

Copia `.env.example` a `.env.local` y ajusta la URL del backend:

```env
BACKEND_INTERNAL_URL=http://localhost:8080/api
```

El navegador llama siempre a `/backend/...`; el servidor de Next.js reenvía esas peticiones a `BACKEND_INTERNAL_URL`. Si prefieres que el navegador hable directo con la API, define `NEXT_PUBLIC_API_URL` (requiere CORS en el backend).

### Con Docker

```bash
docker build -t evaluacion-docente-frontend .
docker run -p 3000:3000 -e BACKEND_INTERNAL_URL=http://host.docker.internal:8080/api evaluacion-docente-frontend
```

La imagen usa el modo `standalone` de Next.js, corre sin privilegios y tiene healthcheck.

### Scripts

| Comando | Para |
| --- | --- |
| `npm run dev` | Desarrollo con recarga |
| `npm run build` | Compilar para producción |
| `npm start` | Servir la build |
| `npm run lint` | Revisar con ESLint |
| `npm run typecheck` | Comprobar tipos con TypeScript |
| `npm test` | Pruebas con Vitest |
| `npm run test:coverage` | Pruebas con cobertura (mínimo 80 %) |

## Pruebas

47 pruebas con Vitest y Testing Library que cubren:

- El cliente de la API (`lib/api.ts`): verbos, rutas, cuerpos, respuestas vacías y mensajes de error amigables.
- El proxy `/backend`: reenvío de método, query y cuerpo, y limpieza de cabeceras.
- El hook `useResource`: carga, error y recarga.
- Formularios de docentes, estudiantes, cuestionarios y evaluaciones: validaciones, envío y errores del servidor.
- Componentes de interfaz: diálogo de confirmación, tabla, bloque de error y aviso de acciones.

La CI (`.github/workflows/ci.yml`) ejecuta lint, tipos, pruebas con cobertura, build, `npm audit` y construye y prueba la imagen Docker. El workflow de seguridad añade Semgrep y Gitleaks.

## Vista previa

| Dashboard institucional | Formulario de evaluación |
|---|---|
| ![Dashboard](./screenshots/dashboard.png) | ![Evaluación](./screenshots/evaluacion.png) |

| Cuadro de honor | Feedback de usuario |
|---|---|
| ![Cuestionario](./screenshots/cuestionario.png) | ![Feedback](./screenshots/feedback.png) |

## Seguridad

Análisis estático (Semgrep) y escaneo de secretos (Gitleaks) corren en cada *push* y PR
(ver [workflow](.github/workflows/security.yml)). Las variables de entorno no se
versionan. Reporta vulnerabilidades según [SECURITY.md](SECURITY.md).

## Tecnologías

Next.js 16 · React · TypeScript · Tailwind CSS v4 · API REST en Java / Spring Boot

---

Proyecto de Luis Enrique González Ramírez — [github.com/KikeGonRam](https://github.com/KikeGonRam)
