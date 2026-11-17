# Revisión de interfaz y recorridos

Revisión del 15/11/2026 sobre la API existente. No se modifica el backend.

## Navegación y accesibilidad

- Tarjetas de proyectos y filas del panel: toda la superficie abre el detalle,
  con un enlace real y nombre que identifica el proyecto. Las tarjetas de
  colaboraciones conservan el botón de baja por encima del enlace; las de
  personas conservan el enlace independiente de contacto.
- Solapas con aspecto de índice de libro: la activa tiene el fondo de la página
  y apertura inferior; transición de altura/borde sin cambiar el ancho del texto.
  Se reserva el ancho del scrollbar para estabilizar el encabezado. También se
  evita una compensación duplicada al desplegar los selectores.
- El acceso Mi espacio del encabezado tiene superficie de botón; Nuestra organización ofrece una tarjeta Ver proyectos que abre propios=true, incluidos los finalizados.
- Foco en contenido al cambiar de ruta; filtros/query params no reinician el foco.
  Los controles tienen foco visible. Los diálogos reciben foco en Cancelar,
  contienen la navegación de teclado y permiten Escape cuando no hay una operación.
  Los errores de la operación se muestran dentro del diálogo abierto.
- SelectInput compartido con Radix: apariencia coherente en botón y desplegable,
  teclado, Escape, etiquetas, opciones deshabilitadas y validación requerida.
  Mantiene name/valor en FormData para los DTO existentes.

## Proyectos y perfiles

- Crear proyecto permite alternar entre perfil nuevo y perfil existente antes
  de publicar. El segundo caso selecciona IDs locales y solo hace POST /proyectos;
  no duplica perfiles mediante POST /perfiles.
- La selección admite varios perfiles y permite quitar uno sin DELETE. Un perfil
  recién creado también se agrega al catálogo local para poder recuperarlo sin
  recargar ni perder el borrador. Los perfiles compartidos explican el alcance de
  sus futuras ediciones.
- Nombre del perfil es la etiqueta de UI; el DTO sigue usando descripcion.
- SkillCreator reutiliza POST /habilidades desde registro y perfil buscado. La
  nueva habilidad se selecciona por el código confirmado por el servidor, como
  requerida u opcional. Enter en su campo de nombre no envía el formulario padre.
- Avance total e historial explican que son estimaciones acumuladas del proyecto
  cargadas por la organización; no porcentajes separados que se suman.

## Roles y participación

- Visitante: explora proyectos abiertos y sus detalles; las pantallas privadas
  ofrecen login y conservan el destino.
- Colaboradora: busca por habilidades, puede consultar el directorio, postularse,
  elegir anonimato público, consultar colaboraciones y darse de baja con confirmación.
  La falta de habilidades se explica por nombre; no simula una operación en curso.
- La pertenencia se consulta en GET /colaboraciones privado. Si ya forma parte
  del proyecto se ofrece Mis colaboraciones, evitando otra postulación inútil.
- Colectivo: proyectos propios, perfiles/avances, revisión de solicitudes,
  aceptación/rechazo con confirmación, búsqueda compatible y mensajes internos.
- Avisos: solo lectura/paginación y PATCH leido true. Los crea el sistema.

## Listados y query params

| Pantalla | Parámetros de URL | Tratamiento |
| --- | --- | --- |
| Proyectos | q, compatibles, propios, page | q/propios/page locales; compatibles consulta la API con JWT |
| Colaboradoras | q, id_perfil, page | q/page locales; id_perfil consulta la API con JWT |
| Mensajes y avisos | q, page | page del servidor; texto dentro de la página recibida |
| Postulaciones de cada perfil | postulacionesPage_ID_PERFIL | paginación del servidor independiente por perfil |

Proyectos y colaboradoras se muestran de nueve en nueve con Anterior/Siguiente,
rango y total. Cambiar el filtro reinicia page sin perder otros parámetros. Una
página inválida se corrige cuando termina de cargar el listado. La portada muestra
hasta seis proyectos y Mi espacio hasta tres proyectos y tres avisos. El panel no
estira las dos columnas a la misma altura. Los botones llevan al listado completo
con el filtro correspondiente.

La API de proyectos/colaboradoras actualmente devuelve el conjunto completo.
La paginación local acota la interfaz, pero no reduce el volumen descargado.
Paginación de servidor para esos recursos requiere un cambio futuro de backend.

## Validación y límites

Se probaron recorridos con DOM/HTTP simulados: creación con perfil nuevo y existente,
alta de habilidad, recuperación de perfil quitado sin duplicados, compatibilidad,
postulación/aceptación/baja, cancelación, roles, selectores y paginación.
Se recorrieron pantallas de ambos roles con backend real, incluyendo vista de 390px,
ausencia de desborde horizontal, apertura/cancelación de diálogo con Escape,
selectores y enlaces. En escritorio se midió la misma posición del logo al cambiar
entre panel, perfil, creación y mensajes. Estas verificaciones no enviaron mensajes,
aceptaron solicitudes ni crearon recursos reales.

Siguen pendientes el E2E completo con escrituras controladas y los faltantes de API
documentados en CONSIGNA_Y_PLAN_FRONTEND.md (por ejemplo, postulaciones propias y
edición de cuenta). No se presentan como flujos completos cuando la API no los ofrece.
# Actualización: navegación móvil de cuenta

En pantallas de hasta 800 px, el botón hamburguesa del encabezado abre un panel
lateral desde la derecha. El panel presenta identidad, enlaces correspondientes
al rol y Cerrar sesión al pie. Las solapas permanecen para escritorio. No hay
scroll horizontal de secciones ni una segunda barra desplegable sobre el contenido.

El panel utiliza un diálogo nativo con título accesible, foco inicial en Cerrar,
Escape y devolución de foco al botón al cancelar. Al elegir una sección se
cierra y la navegación enfoca el contenido. Se respeta movimiento reducido.
La prueba DOM cubre ambos roles, navegación y cierre de sesión; se comprobó en
navegador real la apertura, Escape y el cierre al navegar sin escribir en la base.



## Actualización de UI del 16/11/2026

Ver [Cambios de UI por rol](CAMBIOS_UI_POR_ROL.md) para los recorridos vigentes, auditorías y limitaciones de la API. Mensajes recibidos vive dentro de Avisos de colaboradora; el equipo se gestiona dentro del proyecto para organización. Las postulaciones pendientes son consultas reales, no nuevas notificaciones persistidas. Los perfiles nuevos por modelo se copian con ID propio.
