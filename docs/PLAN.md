# Desarrollo por features

## Referencia vigente

Leer [contrato del backend y permisos por pantalla](CONTRATO_BACKEND.md) antes de implementar cada feature. Esa revisión corresponde a origin/develop 6aa6cac e incluye autenticación, postulaciones, mensajería, paginación y desanotación. Reemplaza las conclusiones iniciales basadas en la branch local antigua.

El backend tiene login JWT y dos roles; ambos registros crean credenciales. La API local todavía corre una versión anterior. No inventar rutas ni rediseñar la seguridad; conectar cada pantalla al contrato existente.

## Parte actual

Branch feature/inicio, creada desde develop, ambas subidas por pedido del usuario. Los cambios de implementación siguen sin commit. React + Vite + Axios, portada responsive y catálogo real con búsqueda local, filtros de estado y carga/error/vacío. Registro y login todavía no están implementados en frontend.

Commits sugeridos (solo el usuario los hace, salvo pedido explícito):

1. chore: configurar proyecto y dependencias
2. feat: agregar inicio y catálogo de proyectos
3. docs: documentar arquitectura y contrato del backend

Revisar diseño antes de cerrar esta parte. No crear commits, merges o pushes automáticamente.

## Siguientes features

1. Login y sesión: JWT Bearer, AuthProvider/useAuth, navegación por rol y respuestas 401/403.
2. Registros: organización y colaboradora con credenciales y catálogos.
3. Detalle de proyecto y avance: perfiles, búsquedas abiertas, participantes y anonimato.
4. Gestión del colectivo: crear proyectos, administrar perfiles, cerrar proyectos y cargar logros.
5. Postulaciones: enviar, revisar, aceptar y rechazar con cupos.
6. Búsqueda de colaboradoras y mensajes del colectivo.
7. Mensajes/notificaciones propios y lectura de avisos.
8. Colaboraciones propias y desanotación con confirmación.
9. E2E funcional y revisión responsive/accesibilidad.

Los límites de edición, baja y consultas que la API aún no expone están detallados en el contrato; no simular éxitos ni agregar endpoints del frontend que no existan en servidor. Trabajar una feature acotada por vez.

## Avance de login y registro
Implementados ingreso JWT, sesión por pestaña, registros con DTO reales y espacio privado por rol. Ver docs/LOGIN_Y_REGISTRO.md para validación y límites. Cambios todavía sin commit. Alta de organización pendiente de disponibilidad del catálogo externo; prueba real de colectivo pendiente de cuenta de acceso.
