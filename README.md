# Código a Voluntad · Frontend

React con JavaScript, Vite, React Router y Axios, organizado por funcionalidades.

## Ejecutar y verificar

```sh
npm ci
npm run dev
npm test
npm run build
```

Configurar VITE_API_URL en .env a partir de .env.example. El backend se ejecuta por separado.
Los tests usan HTTP simulado; no requieren MongoDB ni modifican datos reales.

## Funcionalidades

Inicio, login y registro por rol, catálogo de proyectos, creación con perfiles nuevos o
existentes, alta de habilidades, detalle, administración de perfiles, avances y cierre.
Las operaciones de administración requieren ser la organización dueña del proyecto.

Ver [entregas y validación](docs/ENTREGAS.md), [arquitectura](docs/ARQUITECTURA_FRONTEND.md)
y [contrato del backend](docs/CONTRATO_BACKEND.md).

Los siguientes bloques incorporarán postulaciones, colaboraciones, contacto, mensajes y avisos.
