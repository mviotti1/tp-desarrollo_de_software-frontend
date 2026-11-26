# Código a Voluntad · Frontend

Cliente React con JavaScript, Vite, React Router y Axios. El código se organiza por funcionalidades; las pantallas usan hooks/servicios y no acceden a MongoDB directamente.

## Ejecutar

```sh
npm ci
npm run dev
```

Abrir la URL de Vite, normalmente http://127.0.0.1:5173. Copiar .env.example a .env y configurar VITE_API_URL con la URL del backend, sin /api. Cambiar el entorno requiere reiniciar Vite. No colocar secretos en variables VITE.

En esta sesión se usa http://localhost:3001: una copia local de develop dentro de tmp/cambio-localidades-backend (ignorado), con el proveedor geográfico actualizado, preservando el checkout original del backend. La conexión y las pruebas requieren MongoDB y configuración local de esa API. No ejecutar el seed sobre la base existente.

## Verificar

```sh
npm test
npm run build
```

Los tests usan datos/HTTP simulados y no modifican la base. Incluyen recorridos de creación, postulación anónima, aceptación y desanotación en DOM simulado. La compilación genera dist. La revisión visual y el E2E en navegador real se registran por separado.

## Organización

```text
src/
  app/                  # Rutas, layout y composición
  features/
    auth/               # Login, registro y datos de cuenta
    home/               # Portada
    proyectos/          # Catálogo, detalle, creación, perfiles y avances
    colectivos/         # Catálogo paginado de organizaciones
    perfiles/           # Formulario y adaptación del perfil buscado
    habilidades/        # Alta de habilidad desde registro
    postulaciones/      # Envío anónimo y revisión del colectivo
    colaboraciones/     # Participaciones privadas y baja permanente
    colaboradoras/      # Búsqueda y contacto autorizado
    mensajes/           # Enviados/recibidos y contacto interno
    notificaciones/     # Avisos del sistema y lectura
    panel/              # Mi espacio por rol
  shared/
    api/                # Axios, Bearer y errores
    components/         # Campos, feedback y confirmación
    hooks/              # Carga/cancelación y acciones
    session/            # Persistencia y eventos de sesión
    styles/             # Base y estructura responsive
```

`auth`, `postulaciones` y `proyectos` conservan subcarpetas por responsabilidad.
Las otras nueve features agrupan directamente sus archivos, sin fusionarlos.
Por ejemplo, `mensajes/` contiene `MessagesPage.jsx`, `useMessages.js`,
`messageService.js` y `messages.css`.

## Alcance y revisión

- [Mapa completo: qué contiene cada carpeta y archivo, botones y llamadas a la API](docs/MAPA_COMPLETO_FRONTEND.md).
- [Auditoría de estructura accesible y recorridos por rol](docs/AUDITORIA_RECORRIDOS_ACCESIBLES.md).
- [Auditoría de contraste, ARIA, teclado y tamaños móviles](docs/AUDITORIA_ACCESIBILIDAD.md).
- [Auditoría de seguridad e integración](docs/AUDITORIA_SEGURIDAD.md).
- [Interfaz, accesibilidad, flujos y paginación](docs/UI_Y_FLUJOS.md).
- [Arquitectura y controles de capas](docs/ARQUITECTURA_FRONTEND.md).
- [Cuatro features integradas y su validación](docs/REVISION_EN_4_COMMITS.md).
- [Consigna, cobertura y plan de continuación solo frontend](docs/CONSIGNA_Y_PLAN_FRONTEND.md).
- [Contrato del backend y permisos](docs/CONTRATO_BACKEND.md).
- [Login y registro](docs/LOGIN_Y_REGISTRO.md).

No hay endpoints inventados ni éxitos simulados. Las búsquedas y paginación de listados usan query params; los filtros de texto no soportados por servidor se aplican localmente. La identidad de operaciones privadas sale del JWT. Participación anónima significa anonimato público, no frente al colectivo aceptante.

El registro de organización depende del catálogo externo de ubicaciones. La API actual no admite editar organizaciones/colaboradoras, editar/eliminar proyectos en general, volver un aviso a no leído ni listar postulaciones propias de colaboradora. Esas diferencias se documentan y no se ocultan con formularios falsos.

Branches, commits, merges y pushes solo por pedido explícito del usuario; no agregar coautores. AGENTS.md y los entornos locales están ignorados por Git.

GitHub Actions ejecuta instalación, tests y compilación con cada push/merge a develop y en PRs hacia develop. Ver [.github/workflows/pruebas.yml](.github/workflows/pruebas.yml) y [entregas](docs/ENTREGAS.md).


Detalle de la actualización de componentes, roles, localidades y límites del backend: [Cambios de UI por rol](docs/CAMBIOS_UI_POR_ROL.md).
