# Código a Voluntad · Frontend

Primera parte: base del cliente y propuesta visual con React, JavaScript, Vite, React Router, Axios y Lucide.

## Ejecutar

```sh
npm ci
npm run dev
```

Abrir la URL que imprime Vite, normalmente http://127.0.0.1:5173/. `npm run build` genera dist y `npm run preview` sirve la compilación.

## Arquitectura

```text
src/
  app/                    # Composición y rutas
  features/
    home/
      pages/              # Pantallas
    proyectos/
      components/         # Tarjeta del proyecto
      hooks/              # Carga, búsqueda y filtros
      services/           # Consultas a la API
      adapters/           # Relación de datos para la UI
  shared/
    api/                  # Cliente Axios
    layouts/              # Navegación y pie
    styles/               # Estilos globales y responsive
```

Cada feature de negocio agregará sus servicios HTTP y adaptadores cuando corresponda. Las páginas componen UI; los hooks manejan interacción; los servicios encapsulan solicitudes. No se crean carpetas vacías para funcionalidades futuras. Los componentes y hooks genéricos vivirán en shared.

## Alcance actual

Portada responsive, navegación interna, búsqueda y filtros sobre los proyectos del backend, estado vacío y estilos de foco/teclado. Incluye login real, registros y un espacio privado adaptado al rol; no se simulan operaciones. La ilustración usa CSS e iconos. Las fuentes de Google tienen fuentes del sistema como respaldo.

Ver [plan de features y commits](docs/PLAN.md). El usuario realiza toda operación de branches, commits, merges y pushes. AGENTS.md es un acuerdo local ignorado por Git.

## Backend local y conexión futura

Ejecutar `npm start` desde C:/Users/juani/2026-2c-mxn-tp-backend-group-8. Requiere que su configuración existente pueda conectarse a MongoDB. No modificar esos archivos para ejecutar este frontend.

Copiar .env.example a .env para configurar `VITE_API_URL=http://localhost:3000`, o el puerto real. Axios está centralizado en src/shared/api/httpClient.js. Las rutas no llevan /api. Reiniciar Vite después de cambiar el entorno.

El catálogo consulta /proyectos, /colectivos, /perfiles y /habilidades. La feature proyectos separa componentes, hooks, servicios y adaptadores. Incluye carga, error con reintento y estado vacío. La búsqueda por texto y los filtros de estado se aplican localmente al catálogo descargado. No guardar secretos en variables VITE: son públicas.


Ver también [login, registros y validación](docs/LOGIN_Y_REGISTRO.md). En esta sesión el frontend apunta a la copia actualizada del backend en localhost:3001 mediante .env local.

Referencia funcional actualizada: [contrato del backend y permisos](docs/CONTRATO_BACKEND.md). El servidor local iniciado desde una branch anterior no incluye todavía las funciones de develop; consultar el contrato antes de ampliar la integración.
