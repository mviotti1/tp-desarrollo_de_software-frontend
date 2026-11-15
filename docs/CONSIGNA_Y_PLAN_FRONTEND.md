# Consigna y continuación del frontend sobre la API actual

Revisión: 15/11/2026. Fuente: tercera entrega del TP integrador Código a Voluntad. Contrato efectivo: backend origin/develop 6aa6cac. Acuerdo vigente: solo frontend, sin agregar o modificar endpoints.

## Casos de uso de la consigna

| Caso                                          | Pantalla/código actual                                                | Estado y límite                                                                                                                                                                                                                                      |
| --------------------------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Login y rutas privadas                        | /ingresar, AuthProvider, ProtectedRoute y navegación por rol          | Implementado; login real probado con ambos roles                                                                                                                                                                                                     |
| a. Registro y edición de organización         | /registro/organizacion y /mi-perfil                                   | Alta conectada, datos consultables; catálogo externo caído impide validar localidad. No existe PATCH para editar organización                                                                                                                        |
| b. Registro y edición de colaboradora         | /registro/colaboradora y /mi-perfil                                   | Alta con habilidades, cuenta Git, presentación, nombre/apellido y pronombres opcionales; no hay PATCH para editar perfil existente                                                                                                                   |
| c. CRUD de proyectos                          | /proyectos/nuevo y /proyectos/:id                                     | Crear, consultar, cerrar, gestionar perfiles y logros implementados. No hay edición general ni DELETE de proyecto por HTTP; no se presentan como terminados                                                                                          |
| d. Búsquedas                                  | /proyectos?q=...&compatibles=true, /colaboradoras?q=...&id_perfil=... | Implementadas. Compatibilidad la calcula API; texto filtra el catálogo descargado, sin inventar filtros servidor                                                                                                                                     |
| e. Proyecto, perfiles, participantes y avance | /proyectos/:id                                                        | Perfiles abiertos/cerrados, integrantes con anonimato, logros, porcentaje y enlaces; API pública no entrega nombres de colaboradoras: visitantes ven participación registrada/anónima y usuarios autenticados pueden abrir perfil público no anónimo |
| f. Contacto interno compatible                | Buscar compatibles desde perfil y /mensajes?destinataria=...          | Envío del colectivo según preferencia. El backend no vuelve a validar compatibilidad en el POST; el flujo de UI parte de la búsqueda                                                                                                                 |
| g. Listado de mensajes                        | /mensajes                                                             | Recibidos/enviados por rol, paginados; no se inventa chat de respuesta                                                                                                                                                                               |
| h. Realizar/aceptar/rechazar postulación      | Detalle del perfil y revisión del colectivo dueño                     | Implementado con habilidades reales, confirmaciones, anonimato y errores de cupo/estado                                                                                                                                                              |
| i. Desanotación por ambos roles               | /colaboraciones                                                       | Implementada con aviso de permanencia, confirmación y recarga                                                                                                                                                                                        |
| j. Datos de contacto con autorización         | /colaboradoras/:id                                                    | Solo se muestran campos entregados por servidor; si se omiten, se informa falta de acceso. No hay endpoint independiente de contacto que devuelva el fallo exigido por la consigna: ese punto queda pendiente en API                                 |
| Avisos automáticos                            | /notificaciones                                                       | GET/PATCH leído implementados, sin POST. No-leído no permitido por DTO actual                                                                                                                                                                        |

## Qué no se debe agregar al frontend como si funcionara

- Edición de organización o colaboradora, cambio de contraseña o recuperación de cuenta: sin endpoints.
- Edición general/baja de proyecto o reapertura de proyecto finalizado: sin operación habilitada.
- Mis postulaciones pendientes persistentes de colaboradora: sin consulta HTTP propia.
- Marcar aviso como no leído: PATCH solo admite { leido: true }.
- Responder mensajes o marcar mensajes como leídos: no existe esa API.
- Inventar datos de ubicación o saltarse su validación. No persistir localidades en frontend como reemplazo de la API.
- Garantizar cupos disponibles desde el catálogo: el servidor los controla al aceptar.
- Presentar todos los proyectos en curso como búsquedas abiertas. Portada y catálogo priorizan perfiles abiertos y vigentes en proyectos sin finalizar.

## Plan de modificaciones y revisión, sin cambiar backend

1. Revisar/aprobar el código de los cuatro bloques de docs/REVISION_EN_4_COMMITS.md, comenzando por proyecto/perfiles/avance. Crear commits solo por pedido del usuario.
2. Ejecutar revisión manual responsive con ambos roles: escritorio, tablet y móvil; validar foco/teclado, textos, retornos, formularios y estados de carga/error/vacío. El bloqueo de herramienta visual queda registrado, no equivale a revisión aprobada.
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
