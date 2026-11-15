# Código a Voluntad · Frontend

React con JavaScript, Vite, React Router y Axios. Configurar VITE_API_URL en .env
a partir de .env.example; el backend se ejecuta por separado.

```sh
npm ci
npm run dev
npm test
npm run build
```

Incluye inicio, login/registro, proyectos/perfiles/avances y postulaciones con
anonimato, aceptación/rechazo y baja de colaboraciones.
También incluye directorio, contacto autorizado y mensajes internos.

Las operaciones respetan JWT, roles y propiedad del backend existente.
Los tests usan HTTP simulado y no modifican la base.
Ver [entregas](docs/ENTREGAS.md), [arquitectura](docs/ARQUITECTURA_FRONTEND.md)
y [contrato del backend](docs/CONTRATO_BACKEND.md).
