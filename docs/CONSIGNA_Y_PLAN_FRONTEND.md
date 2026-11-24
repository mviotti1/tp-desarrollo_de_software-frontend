# Consigna y continuación del frontend sobre la API actual

Revisión de edición: 21/11/2026. Fuente: tercera entrega del TP integrador Código a Voluntad y contrato suministrado del backend ff903bd. Acuerdo vigente: solo frontend, sin agregar o modificar endpoints.

## Casos de uso de la consigna

| Caso                                          | Pantalla/código actual                                                | Estado y límite                                                                                                                                                                                                                                      |
| --------------------------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Login y rutas privadas                        | /ingresar, AuthProvider, ProtectedRoute y navegación por rol          | Implementado; login real probado con ambos roles                                                                                                                                                                                                     |
| a. Registro y edición de organización | /registro/organizacion y /mi-perfil | Alta y edición conectadas. PUT /colectivos/:id permite descripción, ubicación y tipo; nombre y credenciales no editables. La localidad debe validarse contra el catálogo disponible. |
| b. Registro y edición de colaboradora | /registro/colaboradora y /mi-perfil | Alta y edición conectadas. PUT /colaboradoras/:id permite nombre de fantasía, habilidades por código, preferencia de avisos y datos opcionales; cuenta Git y credenciales no editables. |
| c. CRUD de proyectos                          | /proyectos/nuevo y /proyectos/:id                                     | Crear, consultar, cerrar, gestionar perfiles y logros implementados. No hay edición general ni DELETE de proyecto por HTTP; no se presentan como terminados                                                                                          |
| d. Búsquedas                                  | /proyectos?q=...&compatibles=true, /colaboradoras?q=...&id_perfil=... | Implementadas. Compatibilidad la calcula API (el directorio usa compatibles=true con las búsquedas abiertas propias): el texto (q) lo busca el backend sin distinguir mayúsculas ni tildes, y el catálogo, el directorio y los mensajes paginan en el servidor                                                                                                                                     |
| e. Proyecto, perfiles, participantes y avance | /proyectos/:id                                                        | Perfiles abiertos/cerrados, integrantes con anonimato, logros, porcentaje y enlaces; API pública no entrega nombres de colaboradoras: visitantes ven participación registrada/anónima y usuarios autenticados pueden abrir perfil público no anónimo |
| f. Contacto interno compatible                | Buscar compatibles desde perfil y /mensajes?destinataria=...          | Envío del colectivo según preferencia. El backend no vuelve a validar compatibilidad en el POST; el flujo de UI parte de la búsqueda                                                                                                                 |
| g. Listado de mensajes                        | /mensajes                                                             | Recibidos/enviados por rol, paginados; no se inventa chat de respuesta                                                                                                                                                                               |
| h. Realizar/aceptar/rechazar postulación      | Detalle del perfil y revisión del colectivo dueño                     | Implementado con habilidades reales, confirmaciones, anonimato y errores de cupo/estado                                                                                                                                                              |
| i. Desanotación por ambos roles               | /colaboraciones                                                       | Implementada con aviso de permanencia, confirmación y recarga                                                                                                                                                                                        |
| j. Datos de contacto con autorización         | /colaboradoras/:id                                                    | Solo se muestran campos entregados por servidor; si se omiten, se informa falta de acceso. No hay endpoint independiente de contacto que devuelva el fallo exigido por la consigna: ese punto queda pendiente en API                                 |
| Avisos automáticos                            | /notificaciones                                                       | GET/PATCH leído implementados, sin POST. No-leído no permitido por DTO actual                                                                                                                                                                        |

## Edición exigida y disponible desde ff903bd

- **a. Organización:** desde /mi-perfil, Editar organización precarga descripción, ubicación y tipo; guarda con PUT /colectivos/:id y muestra la respuesta del servidor. El nombre de la organización, usuario y contraseña no se editan.
- **b. Colaboradora:** desde /mi-perfil, Editar mi perfil permite nombre de fantasía, nombre/apellido, presentación, pronombres, habilidades y preferencia de mensajes/avisos. Guarda con PUT /colaboradoras/:id; no envía cuentaGit ni credenciales.
- Los PUT son reemplazos completos: siempre se mandan todos los campos editables, incluidos los opcionales sin modificar. Las habilidades se convierten de ObjectIds a códigos usando el catálogo real; si alguna no puede resolverse se bloquea el guardado para evitar pérdidas.
- La precarga usa getMyProfile, que pide la cuenta propia por id: GET /colectivos/:id o GET /colaboradoras/:id (con su catálogo de habilidades).
- **c. CRUD de proyectos:** sigue pendiente la edición general y eliminación por HTTP. PATCH /proyectos/:id solo modifica finalizado; no reemplaza la edición de título/descripción. Este límite es independiente de los nuevos PUT de cuenta.

La edición trata errores por campo del 400, sesión expirada, permisos y catálogo de localidades no disponible. Conserva el borrador ante errores y ofrece reintento. Los permisos definitivos los controla el backend: rol y coincidencia entre :id y sub del token.

## Qué no se debe agregar al frontend como si funcionara

- Cambio de nombre del colectivo, cuentaGit, usuario, contraseña o recuperación de cuenta: no hay operación habilitada para estos cambios.
- Edición general/baja de proyecto o reapertura de proyecto finalizado: sin operación habilitada.
- Mis postulaciones pendientes persistentes de colaboradora: sin consulta HTTP propia.
- Marcar aviso como no leído: PATCH solo admite { leido: true }.
- Responder mensajes o marcar mensajes como leídos: no existe esa API.
- Inventar datos de ubicación o saltarse su validación. No persistir localidades en frontend como reemplazo de la API.
- Garantizar cupos disponibles desde el catálogo: el servidor los controla al aceptar.
- Presentar todos los proyectos en curso como búsquedas abiertas. Portada y catálogo priorizan perfiles abiertos y vigentes en proyectos sin finalizar.

## Plan de modificaciones y revisión, sin cambiar backend

1. Los cuatro bloques de docs/REVISION_EN_4_COMMITS.md ya están publicados en ramas e integrados a develop mediante merges que conservan sus commits. Las próximas mejoras también deben pasar por una rama; no crear commits directamente sobre develop.
2. La revisión visual real comprobó navegación y roles, tarjetas, selectores, confirmaciones y estabilidad del encabezado. La mejora de recorridos agrega accesos visibles a perfiles, postulaciones y administración, identifica la organización y ofrece una página independiente /proyectos/:id/avances. Se comprobó su consulta pública y gestión como organización, además de la adaptación móvil a 390 px sin desborde horizontal. Las pruebas DOM verifican también que una colaboradora no recibe controles de gestión. Continuar esta revisión cuando se incorporen pantallas.
3. Hacer una prueba E2E en navegador real del recorrido crear proyecto/perfil → postularse anónimamente → aceptar → ver colaboración → desanotar. Usar entorno/datos de prueba acordados; no ejecutar seed en la base actual.
4. Verificar organización cuando vuelva el servicio externo de provincias/localidades. El formulario y POST ya usan el contrato existente; no cambiarlo ni inventar datos por la caída.
5. Validar manualmente los casos de API 401, 403, 404, 409 y 422 en las pantallas correspondientes, sin confundir rechazo del servidor con éxito local.
6. Justificar los requisitos no funcionales: navegación por tareas, componentes consistentes, labels/foco, envío bloqueado para evitar duplicados, paginación y catálogos precargados. Las pruebas automatizadas actuales cubren contratos y recorridos React, no reemplazan E2E ni revisión visual.
7. Coordinar despliegue de frontend con URL del backend mediante VITE_API_URL y revisar CORS. No publicar ni cambiar audiencias automáticamente.
8. Mantener documentadas las diferencias de a/b/c/j hasta que el equipo de backend cambie su contrato. No prometer cumplimiento completo de esas partes desde un frontend solo.

## Pruebas exigidas por la entrega

- Cliente React/Vite + Axios: presentes.
- Tests actuales: npm test, contratos HTTP simulados, reglas e interacciones con DOM simulado. No escriben en la base.
- E2E de funcionalidad en navegador real: pendiente, no confundir con test de carga de página o tests DOM.
- Test de integración de un controlador del backend: fuera del repositorio frontend y del alcance acordado. No se modifica backend para cumplirlo desde acá.
- Despliegue: pendiente de coordinación; desarrollo actual local.

## Revisión de contrato y límites de la evidencia

- La auditoría previa contrastó 33 operaciones de negocio del Swagger con los routers de origin/develop. Esta actualización suma los dos PUT de edición de cuenta propia del contrato ff903bd. El Swagger omite algunos parámetros de paginación que sí admite el código; prevalece el contrato efectivo documentado en CONTRATO_BACKEND.md.
- El backend actual entrega id_perfil en las colaboraciones. Los registros antiguos que no lo tengan no permiten deducir a qué perfil pertenece cada integrante; no se asignan por sus habilidades ni se modifica la base para corregirlos durante la auditoría.
- Revisar con el equipo el anonimato antes de la aceptación: el alta de colaboradora genera avisos que incluyen cuentaGit (colaboradoraService.js y domain/notificacion.js). Ocultarlo en esta UI no corrige lo que entrega el servidor. No se cambió el backend.
- La consulta visual y el login reales no equivalen a un E2E completo con escrituras. La revisión no ejecutó el seed ni creó, aceptó o eliminó registros de la base.


## Actualización de UI del 16/11/2026

Ver [Cambios de UI por rol](CAMBIOS_UI_POR_ROL.md) para los recorridos vigentes, auditorías y limitaciones de la API. Mensajes recibidos vive dentro de Avisos de colaboradora; el equipo se gestiona dentro del proyecto para organización. Las postulaciones pendientes son consultas reales, no nuevas notificaciones persistidas. Los perfiles nuevos por modelo se copian con ID propio.
