# Cambios de UI por rol y auditoría final

Fecha: 16/11/2026. Implementaciones publicadas en feature/componentes-compartidos y feature/flujos-por-rol, integradas a develop mediante merge. Documentación en docs/mapa-y-auditorias. Backend sin modificaciones.

## Funcionalidades implementadas

- Colaboradora: mensajes completos en Avisos, separados de novedades y con búsqueda en query params. No hay conversación ni sección independiente de Mensajes.
- Organización: Avisos incluye postulaciones pendientes reales con enlace directo a proyecto/perfil; Mis colaboraciones se sustituye por gestión dentro del proyecto.
- Detalle de proyecto: equipo al comienzo, postulaciones arriba y compactas, perfiles con detalles desplegables y acciones dentro de cada tarjeta. Se conserva confirmación para aceptar, rechazar y desvincular.
- Crear proyecto solo permite crear perfiles propios (se quitó "Usar un perfil como modelo"). Un perfil pertenece a un solo proyecto: el backend rechaza con 409 crear o asociar un perfil que ya usa otro proyecto, y los perfiles que estaban compartidos se separaron en la base con sus postulaciones y colaboraciones.
- Componentes reutilizables con MUI y Emotion para tarjetas, botones, acordeones, solapas, skeletons y selector de localidades. Se conserva el estilo crema y verde de la aplicación.
- Navegación móvil con menú lateral derecho, cierre por Escape/fondo y salida dentro del menú. Sin solapas en varias filas ni scroll horizontal.
- Localidad integra buscador y listado en un solo campo con filtrado inmediato y selección por teclado. Provincia sigue siendo un filtro opcional. Solo una opción válida aporta ID al registro.
- Skeletons en cargas iniciales de pantallas, catálogos y paneles. Las operaciones conservan estado de progreso. Las pestañas de Avisos montan y cargan únicamente el panel seleccionado.
- Márgenes reducidos y eliminación del adorno coral con forma de asterisco.

## Auditorías paralelas

Se realizaron tres revisiones independientes: contrato/capas e integración, accesibilidad y recorridos, y seguridad/permisos. Revisaron código del frontend y contrato del backend, sin modificar el backend ni escribir datos de prueba en la base.

Hallazgos corregidos: recuperación de perfil creado pero todavía no asociado; exclusión de referencias a perfiles eliminados en pendientes; limpieza de filtros al pasar de novedades a mensajes; identificación del perfil ocupado en el equipo; nombres accesibles de aceptar/rechazar; encabezados de acordeones; conservación del foco al refrescar; reinicialización del formulario al cambiar el modelo de perfil. No se detectaron bloqueantes nuevos de permisos o anonimato en este lote. Esto no constituye una garantía de ausencia de vulnerabilidades del sistema completo; las observaciones anteriores siguen en AUDITORIA_SEGURIDAD.md.

## Verificación

- `npm test`: 65 pruebas aprobadas, incluyendo capas, contratos HTTP, roles, filtros, reintento sin duplicar perfil y localidad válida.
- `npm run build`: correcto. Advertencia de tamaño del bundle principal (~848 kB sin gzip, ~268 kB gzip); particionar por rutas queda como mejora de rendimiento.
- Recorrido en navegador contra API local: organización, pendientes y acceso a revisión; colaboradora y contenido real recibido; registro y búsqueda/selección de Palermo sin enviar el formulario. No se aceptaron ni rechazaron postulaciones reales.

## Configuración de API

`.env.example` contiene `VITE_API_URL=https://two026-2c-mxn-tp-backend-group-8.onrender.com` y alternativa comentada para localhost. Cada persona copia el ejemplo a `.env` y elige el host/puerto. No debe incluir claves privadas: las variables VITE se publican en el navegador.

En esta revisión Render respondió healthcheck pero POST /login devolvió 404 y localidades devolvió 500. La preview quedó conectada al backend local compatible en `http://localhost:3001`, configurado en el `.env` ignorado. El proveedor geográfico se consume a través del backend, no directamente desde React.

## Límites que requieren backend

- No se generan notificaciones persistidas por postularse/aceptar/rechazar. El panel Postulaciones consulta pendientes existentes; no hace POST de notificaciones.
- No hay confirmación de lectura de mensajes ni relación estructurada aviso-mensaje. Marcar leído afecta al aviso del sistema.
- La unicidad de perfiles nuevos se respeta en esta interfaz mediante copias; el backend sigue permitiendo compartir registros antiguos. No se modifican automáticamente referencias ni postulaciones.
- No se agregaron endpoints ni operaciones que el servidor no admita.


## Publicación por ramas

| Rama | Commit | Validación antes del merge |
|---|---|---|
| feature/componentes-compartidos | a311255 | 57 tests y build correctos |
| feature/flujos-por-rol | 2443f11 | 65 tests y build correctos |
| docs/mapa-y-auditorias | Documentación de este lote | Sin cambios de ejecución; conserva los 65 tests del código integrado |

Las tres ramas se conservan en GitHub y se integran con merge --no-ff. Autor configurado: Juan Galzerano. Sin trailers de coautoría.
