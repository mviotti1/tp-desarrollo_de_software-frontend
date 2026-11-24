# Contrato del backend para las pantallas

Base de revisión: 14/11/2026, backend 6aa6cac. Actualización de edición: 21/11/2026, contrato suministrado del commit `ff903bd`; no se modifica el repositorio backend.

## Acuerdos

Conectar el frontend al backend existente. Priorizar una UI/UX clara y respetar su autenticación. No rediseñar seguridad ni modificar el backend. Los faltantes se documentan como límites de integración, no como bloqueos para el resto del trabajo.

El proceso en localhost:3000 se inició desde `feature/swagger-busquedas`, una versión anterior. Leer origin/develop no actualiza ese proceso. Antes de probar login se necesita ejecutar el backend actualizado en un entorno separado o con el checkout que decida el usuario, preservando su cambio local en src/config/database.js. No ejecutar seeds ni cambiar datos para esta revisión.

## PR y features revisados

Se consultó el listado completo de PR (1–29), las branches remotas y la implementación consolidada en develop: rutas, middleware, controladores, DTO, servicios, repositorios relacionados y casos de tests. No se ejecutaron tests de la versión nueva ni se probó su login en vivo.

- #29 login y autenticación: https://github.com/ddsw-mn/2026-2c-mxn-tp-backend-group-8/pull/29
- #25 y #28 postulaciones: estados, perfiles abiertos, fecha límite, cupos y anonimato.
- #27 desanotar: baja de colaboración y cancelación de postulación aceptada para liberar cupo.
- #26 mensajes y notificaciones: mensajes privados y avisos automáticos.
- #24 paginación: colectivos, postulaciones, mensajes y notificaciones.
- #23 correcciones; #20 Swagger/búsquedas; #19 búsquedas; #18 notificaciones; #16 logros; #8 perfiles. Las features anteriores de ubicaciones, anonimato, seeds y tests forman parte del código consolidado.
- Develop incluye además correcciones posteriores al login por recursión en constructores de servicios. Usar el commit consolidado, no solo el head de la feature de login.

## Autenticación real

Dos roles: `colectivo` y `colaboradora`. No existe rol administrador en el modelo actual.

POST /login es público. Body estricto: `{ usuario, password }`.
Respuesta: `{ status: 'success', data: { token, rol, _id } }`.
`_id` identifica al colectivo/colaboradora, no a la entidad usuario.
JWT: sub (ID del dueño), rol, usuario; para colaboradora también cuentaGit; además iat y exp. Vencimiento predeterminado 1h. Enviar `Authorization: Bearer <token>` para operaciones privadas. No enviar usuario/rol/ID del emisor en el body cuando el servidor los obtiene del token.

No hay endpoints de refresh, logout, /me o recuperación de contraseña. El logout del frontend elimina la sesión y los datos privados en memoria. Al recibir 401 en una operación privada, limpiar sesión y pedir login; distinguir el 401 de credenciales inválidas del formulario de login. 403 se muestra como falta de permiso; no cerrar sesión por ese motivo.

Diseño previsto: AuthProvider + useAuth, cliente Axios compartido con token para solicitudes privadas y rutas privadas por rol. La sesión determina menú y acciones; las pantallas atienden también rechazos del servidor. No implementar login alternativo ni simular usuarios.

## Registro

Ambos registros son públicos y crean entidad + credenciales; no devuelven token. Después de registrar, llevar a login con confirmación de alta (o implementar una llamada explícita a login si se acuerda ese flujo). No asumir sesión automática.

POST /colectivos:
- nombre, descripcion, tipo (`fundacion`, `asociacion barrial`, `ONG`, `asamblea`).
- ubicacion: { idLocalidad, direccion }; idLocalidad se valida contra catálogo real.
- usuario obligatorio; password mínimo 8 caracteres.

POST /colaboradoras:
- nombreFantasia, cuentaGit, habilidades (mínimo una), aceptaNotificaciones (booleano), password (mínimo 8).
- usuario opcional: por defecto usa cuentaGit.
- nombre, apellido, pronombres (array), presentacion: opcionales.

Las habilidades en formularios se envían como CODIGOS del catálogo, no como ObjectId. Las lecturas devuelven referencias por ID. Crear un proyecto usa IDs de perfiles. DTO estrictos: no mandar campos extra, confirmación de contraseña, rol o ID del dueño.

## Matriz de llamadas y pantallas

P = público, A = ambos roles autenticados, C = colectivo, V = colaboradora.

| Llamada | Acceso efectivo | Uso en UI |
| --- | --- | --- |
| POST /login | P | Ingresar |
| POST /colectivos | P | Registro de organización con credenciales |
| POST /colaboradoras | P | Registro de colaboradora con credenciales |
| PUT /colectivos/:id | C, cuenta propia | Editar descripción, ubicación y tipo desde /mi-perfil |
| PUT /colaboradoras/:id | V, cuenta propia | Editar datos personales, habilidades y preferencia desde /mi-perfil |
| GET /colectivos | P, paginado | Nombres y datos de organizaciones |
| GET /habilidades | P | Opciones de formularios y nombres de habilidades |
| POST /habilidades | P actualmente | Sin pantalla administrativa solicitada |
| GET /ubicaciones/provincias | P | Selección de provincia |
| GET /ubicaciones/localidades | P | Selección de localidad; el endpoint actual lista todas |
| GET /proyectos | P | Catálogo público |
| GET /proyectos?compatibles=true | V | Proyectos acordes a la colaboradora autenticada |
| POST /proyectos | C | Crear proyecto; dueño sale del token |
| PATCH /proyectos/:proyecto | C, dueño | Body { finalizado }; cierre manual |
| GET /proyectos/:proyecto/perfiles | P | Perfiles del detalle |
| GET /proyectos/:proyecto/colaboraciones | P | Participantes, preservando anonimato |
| GET /proyectos/:proyecto/logros | P | Avance e hitos |
| GET /perfiles | P | Catálogo de perfiles |
| POST /perfiles | C | Crear perfil antes de asociarlo |
| PATCH /perfiles/:perfil | C | Modificar perfil; requiere DTO completo, no partial |
| DELETE /perfiles/:perfil | C | Baja de perfil |
| PUT /proyectos/:proyecto/perfiles/:perfil | C, dueño del proyecto | Asociar perfil |
| DELETE /proyectos/:proyecto/perfiles/:perfil | C, dueño del proyecto | Desasociar perfil |
| POST /proyectos/:proyecto/logros | C, dueño | Registrar avance |
| PATCH /proyectos/:proyecto/logros/:logro | C, dueño; logro del proyecto | Editar avance |
| DELETE /proyectos/:proyecto/logros/:logro | C, dueño; logro del proyecto | Eliminar logro |
| GET /colaboradoras | A | Listado con contacto filtrado por servidor |
| GET /colaboradoras?id_perfil=:perfil | A | Buscar compatibles con un perfil; acción de contacto solo para C |
| GET /colaboradoras?compatibles=true[&id_perfil=:perfil] | C | Compatibles con las búsquedas abiertas propias, paginado, cada una con perfilesCompatibles (proyecto y perfil); id_perfil achica a una búsqueda propia (404 si no lo es) |
| POST /proyectos/:proyecto/perfiles/:perfil/postulaciones | V | Postularse |
| GET /proyectos/:proyecto/perfiles/:perfil/postulaciones | C, dueño | Revisar postulaciones, paginado |
| PATCH /proyectos/:proyecto/perfiles/:perfil/postulaciones/:postulacion | C, dueño | Aceptar o rechazar |
| GET /colaboraciones | A | Las propias o las de los proyectos del colectivo |
| DELETE /colaboraciones/:colaboracion | A, participante o dueño del proyecto | Desanotar con confirmación |
| POST /mensajes | C | Enviar mensaje; emisor sale del token |
| GET /mensajes | A, propios, paginado | Recibidos para colaboradora; enviados para colectivo |
| GET /notificaciones | A, propias, paginado | Avisos |
| PATCH /notificaciones/:notificacion | A, propia | Body { leido: true }; solo lectura irreversible |

Las rutas se montan sin /api. No usar las antiguas rutas de proyectos bajo /colectivos/:id, ni las notificaciones bajo /colaboradoras/:cuentaGit. Búsqueda compatible usa ?compatibles=true y token, no ?cuentaGit.

## Postulaciones y colaboraciones

Body para postularse: `{ habilidades: [codigos], anonima: boolean }`. Quien se postula sale del token. El perfil debe pertenecer al proyecto; proyecto sin finalizar; búsqueda abierta y fecha vigente. No permite duplicar pendiente/aceptada para el mismo perfil y proyecto. Una rechazada/cancelada permite volver a postularse.

PATCH de decisión: `{ estado: 'aceptada' | 'rechazada' }`.
Solo procesa pendientes. Aceptar verifica cupo opcional, habilidades de la colaboradora y duplicación de colaboración a nivel proyecto; crea la colaboración y luego marca aceptada. La respuesta aceptada es una colaboración; la rechazada es una postulación. El adaptador debe distinguirlas o recargar listados, no asumir un DTO idéntico.

Perfil: descripcion, habilidadesRequeridas/Opcionales, tipoCompromiso { tipo: horas_totales|horas_semanales|horas_mensuales, horas }, modalidadColaboracion (gratuita|incentivada|contratacion), estadoPostulaciones (abiertas|cerradas), fechaFinPostulaciones opcional y cantidadColaboradoras opcional. Cupo ausente significa sin límite. En curso no equivale a búsqueda abierta. La fecha final incluye todo el día según reloj del servidor; ante conflicto recargar el estado real.

La vista pública de colaboraciones devuelve id_colaboradora null cuando anonima=true. Mostrar participación anónima, sin reconstruir identidad con otra fuente. GET /colaboraciones privado conserva identidad para participante y colectivo.

Desanotar: DELETE /colaboraciones/:id da baja lógica y pasa la postulación aceptada a cancelada para liberar cupo. Advertir que la baja es permanente; no ofrecer deshacer ni restaurar. El backend permite una nueva postulación tras cancelación; eso no restaura la colaboración anterior.

## Datos de contacto y mensajes

GET /colaboradoras devuelve nombreFantasia, habilidades, pronombres, presentacion y aceptaNotificaciones; cuentaGit/nombre/apellido solo si es la propia colaboradora o el colectivo tiene una postulación aceptada de esa cuenta en alguno de sus proyectos. Campo ausente significa no disponible para esta respuesta: no recuperarlo de una caché de otra sesión.

Las postulaciones pendientes y rechazadas omiten cuentaGit. Revisarlas por habilidades, sin inventar nombre o contacto. No hay endpoint separado de contacto que devuelva 403: hoy el servidor omite los campos en el listado.

POST /mensajes body: `{ id_colaboradora, contenido }`. El ID es el de la búsqueda; no exige conocer cuentaGit. Solo colectivo; si la destinataria aceptaNotificaciones=false devuelve 422. No hay respuesta de colaboradora, chat bidireccional, adjuntos o confirmación de lectura de mensajes. No dibujar controles que prometan esas funciones.

Las notificaciones se crean por mensaje, proyecto nuevo o colaboradora nueva compatible. No existe POST público de notificaciones en la versión actual. DTO: _id, contenido, leido; mensajes: _id, id_colectivo, id_colaboradora, contenido. No inventar fechas que esos DTO no entregan.

## Paginación, errores y estados de interfaz

Colectivos, postulaciones, mensajes y notificaciones: `{ status, data, page, limit, total, totalPages }`. page por defecto 1; limit por defecto 5, máximo 50. Los demás listados revisados siguen como arrays en data. Para resolver organizaciones del catálogo no asumir que la primera página contiene todas: recorrer páginas o mantener caché completa de ese catálogo.

Éxito de alta usual: 201; lectura/login/modificación: 200. Errores: status, message, details (campo/mensaje en validación), timestamp. Contemplar 400 validación, 401 sesión/credenciales, 403 permiso, 404 recurso, 409 estado/cupo/duplicado y 422 incompatibilidad/preferencia de contacto. Mostrar carga, vacío, confirmación, error y reintento; bloquear doble envío durante mutación.

## Límites que condicionan integración (sin modificar backend)

- La edición de organización/colaboradora existe por PUT desde ff903bd, con campos limitados según el contrato siguiente. Sigue sin haber DELETE de proyecto ni edición general de título/descripcion de proyecto; PATCH /proyectos/:id solo modifica finalizado.
- No hay GET /proyectos/:id ni /me ni listado de postulaciones propias para colaboradora. El detalle puede partir del catálogo y consultar subrecursos, atendiendo acceso directo por URL. Mis proyectos de colectivo puede filtrar id_colectivo en catálogo; no inventar endpoint.
- Edición/baja de perfiles verifica rol colectivo, sin propiedad en el servicio. La UI de gestión se acota a contexto de proyectos propios, pero no afirmar que el servidor comprueba propiedad de cada perfil.
- POST /habilidades es público y no existe administrador; no asumir el esquema de permisos propuesto antes de leer la feature.
- Mensajería valida preferencia de contacto pero no compatibilidad con un perfil. La UI debe partir de la búsqueda compatible para mantener el flujo de la consigna.
- Avisos de colaboradora nueva incluyen cuentaGit en su texto; no confundirlo con acceso a DTO de contacto.
- Crear/editar logros no actualiza automáticamente porcentajeConcrecion y enlaces del proyecto en el repositorio revisado. Para avance consultar /logros, no asumir sincronización del resumen del proyecto.
- JWT no tiene refresh/revocación por endpoint; logout es local. No diseñar botones de recuperación de contraseña como si existiera una API.

## Orden de trabajo actualizado

1. Cerrar la feature de inicio con la revisión visual del usuario. Antes de integrar contra develop, contemplar paginación de colectivos.
2. Login/sesión y navegación por rol, con manejo de 401/403. Preparar backend actualizado para pruebas preservando checkout y datos existentes.
3. Registro de colectivo y colaboradora con credenciales reales y opciones de catálogos.
4. Detalle de proyecto/perfiles/avance público y acceso a postularse condicionado por sesión/rol.
5. Gestión del colectivo: alta de proyectos y perfiles, asociación, cierre y logros según API disponible.
6. Postulación de colaboradora y revisión/decisión del colectivo, cupos y anonimato.
7. Búsqueda de colaboradoras, mensajes y notificaciones.
8. Mis colaboraciones, desanotación y presentación de contacto según respuesta del servidor.
9. E2E de flujo completo con dos roles y revisión de UX. No implementar todas estas partes en una única feature.


## Actualización de UI del 16/11/2026

Ver [Cambios de UI por rol](CAMBIOS_UI_POR_ROL.md) para los recorridos vigentes, auditorías y limitaciones de la API. Mensajes recibidos vive dentro de Avisos de colaboradora; el equipo se gestiona dentro del proyecto para organización. Las postulaciones pendientes son consultas reales, no nuevas notificaciones persistidas. Los perfiles nuevos por modelo se copian con ID propio.


## Edición de cuenta propia — ff903bd

Los dos endpoints devuelven HTTP 200 y `{ status: "success", data: entidadActualizada }`. Requieren Bearer; el cliente pasa requiresAuth: true al transporte. El :id es el ID de la entidad (session.id), no el del documento de credenciales. El servidor verifica rol y propiedad.

### PUT /colectivos/:id

Rol colectivo. Body estricto, todos los campos obligatorios:

```json
{"descripcion":"Causa","ubicacion":{"idLocalidad":"ID_DEL_CATALOGO","direccion":"Dirección"},"tipo":"fundacion"}
```

Tipos exactos: fundacion, asociacion barrial, ONG, asamblea. No enviar nombre, usuario, password ni _id. Respuesta: _id, nombre, descripcion, ubicacion y tipo. Errores: 400 por campos inválidos/extra/faltantes; 401 por token; 403 por rol o ID ajeno; 404 por cuenta o localidad inexistente; 500 conocido cuando falla el proveedor externo de localidades.

### PUT /colaboradoras/:id

Rol colaboradora. Obligatorios: nombreFantasia, habilidades (mínimo un código real) y aceptaNotificaciones booleano. Opcionales: nombre, apellido, presentacion y pronombres (array de strings). No enviar cuentaGit, usuario, password ni _id. Respuesta: _id, nombreFantasia, cuentaGit, nombre, apellido, habilidades (ObjectIds), pronombres, presentacion y aceptaNotificaciones. Errores: 400 por validación; 401 por token; 403 por rol o ID ajeno; 404 por cuenta o código inexistente.

**PUT reemplaza todos los campos editables.** Omitir un opcional de colaboradora lo elimina (null/[]). El adapter incluye siempre los opcionales actuales, incluso sin cambios; vaciarlos explícitamente desde el formulario representa quitarlos. Las lecturas de habilidades vuelven con IDs; el adapter resuelve los códigos desde skills y bloquea si falta una correspondencia.

La precarga usa getMyProfile(session, signal), que pide la cuenta propia con GET /colectivos/:id o GET /colaboradoras/:id. La respuesta exitosa actualiza el perfil en pantalla y el formulario al reabrirlo. La sesión sigue vigente: no se refresca JWT porque ni sub ni cuentaGit cambian.

Errores de validación: `{ status: "fail"|"error", message, details?: [{campo,mensaje}], timestamp }`. El hook conserva el mensaje global de apiError y también los detalles por campo. Ante 400/403/404/500 conserva el borrador y permite corregir/reintentar. Ante 401 el interceptor existente limpia la sesión.

### Observaciones para backend

- El reemplazo total hace que omitir un opcional borre información. Es parte del contrato, no se sustituye por un PATCH inventado; conviene que quede explícito en Swagger y con pruebas de regresión del servidor.
- La asimetría entre habilidades enviadas por código y devueltas por ID exige cargar el catálogo para editar sin pérdida. La UI bloquea referencias no resolubles; una respuesta con ambos identificadores simplificaría el cliente, sin asumirla ahora.
- Una caída del servicio geográfico puede impedir guardar también descripción/tipo aunque la localidad siga igual. Se conserva el formulario; la validación y disponibilidad del catálogo siguen siendo responsabilidad del servidor.
- Existen GET /colaboradoras/:id (con token; los datos de contacto dependen de quién pregunta), GET /colectivos/:id y GET /proyectos/:id (públicos). El frontend los usa para Mi perfil, el detalle de colaboradora, el detalle y los avances de proyecto y la postulación.


### Verificación frontend de esta actualización

`npm test`: 78 pruebas aprobadas, incluida arquitectura. Se cubren precarga por rol, PUT completo sin pérdida de opcionales, habilidades ID→código, lista estricta de campos, errores 400/403 con corrección y reintento, cancelación, catálogo caído y habilidades irresolubles. `npm run build`: correcto; conserva la advertencia de tamaño del bundle.

La prueba de navegador a 1280 y 390 px usó HTTP simulado según el contrato: ambos roles guardan y ven el resultado, sin desborde ni errores de ejecución y con botones de al menos 44 px. No se escribieron cuentas reales. Queda por comprobar el guardado contra una instancia desplegada con ff903bd; esta tarea no cambia ni arranca otra versión del repositorio backend.
