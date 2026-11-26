# Auditoría de estructura accesible y recorridos por rol

Fecha: 16/11/2026. Frontend revisado: develop, 3093b8e. Complementa AUDITORIA_ACCESIBILIDAD.md.

## Qué se comprobó y qué no

Se recorrió la UI real con cuentas de prueba de ambos roles, se inspeccionaron el árbol de accesibilidad y el DOM visible, y un agente independiente revisó el código. Se probaron navegación, formularios sin envío, apertura/cancelación de diálogos y nombres de acciones. Se reinició la API local y se comprobó recuperación con Volver a intentar.

Esto es una revisión de la estructura que utiliza un lector de pantalla, no una prueba auditiva completa con NVDA, JAWS o Narrador. No se encontró NVDA en las ubicaciones de instalación comprobadas; no se instaló ni configuró un lector. No se crearon proyectos, postulaciones, mensajes o cuentas ni se aceptaron o eliminaron datos en esta auditoría.

## Conclusión

Los roles tienen acceso a sus pantallas principales y los permisos visibles siguen el backend. Sin embargo, hay pérdidas de contexto, nombres repetidos y confirmaciones frágiles. No se debe describir la experiencia como completamente accesible o terminada hasta corregir y volver a probar estos puntos.

## Wireframes semánticos de los recorridos esperados

Estos esquemas describen tareas, no agregan requisitos ni endpoints.

### Visitante que quiere colaborar

```text
Encabezado: inicio / explorar / ingresar / registrarse
Contenido: buscar proyectos → resultados nombrados → proyecto elegido
Proyecto: nombre + organización + perfiles + avances
Perfil elegido: requisitos + ingresar para postularse
Acceso: entrar o registrarse SIN perder proyecto/perfil de origen
Retorno: mismo proyecto, foco en el perfil que motivó el acceso
```

### Colaboradora

```text
Mi espacio: oportunidades abiertas compatibles + avisos recientes
Explorar: búsqueda/filtro → proyecto → perfil compatible
Postularse: habilidades propias + opción de anonimato + enviar
Resultado: pendiente de revisión, anunciado y visible
Mi cuenta: colaboraciones aceptadas / mensajes recibidos / avisos / perfil
Colaboración: ver proyecto o pedir baja → confirmar/cancelar → resultado estable
```

La API no permite listar las postulaciones pendientes propias. Eso limita el seguimiento posterior; no se reemplaza con un listado ficticio ni se considera resuelto por guardar algo solo en memoria.

### Organización

```text
Mi espacio / Nuestra organización → proyectos propios
Crear proyecto: título y descripción → crear o reutilizar perfiles → publicar
Detalle: perfiles / postulaciones / administración / avances
Postulaciones: solicitud identificable → aceptar/rechazar → confirmación contextual
Resultado: aviso persistente + lista actualizada + foco predecible
Equipo: colaboraciones aceptadas / desvinculación con confirmación
Buscar personas: filtros → perfil → contacto → regresar a los mismos resultados
```

## Hallazgos ordenados por impacto

### P2 — Retorno al proyecto después del acceso

**Observado en navegador real:** visitante abrió Sitio institucional, eligió Ingresá para postularte en el perfil UX y entró con una cuenta existente de colaboradora; terminó en Mi espacio. Debió localizar el proyecto nuevamente.

`src/features/auth/pages/LoginPage.jsx` combina una redirección declarativa al detectar sesión (`Navigate` a Mi espacio) y otra imperativa después de `startSession` que intenta usar `state.from`. Se deben unificar los destinos y probar la transición. La causa exacta debe confirmarse con una regresión; el resultado incorrecto sí fue observado.

**Comprobado en código:** el camino login → registro pierde `from` en `LoginPage.jsx`, `RegisterChoicePage.jsx` y `RegisterPage.jsx`. Conservar proyecto y, cuando corresponda, ancla del perfil durante todo ese recorrido. Cambiar también el texto genérico “continuar a tu espacio” por una indicación coherente con la tarea original.

### P2 — Resultado de aceptar/rechazar y foco durante la recarga

`useApplicationReview.js` establece un aviso local y llama a `onChanged`. El detalle lo conecta a `resource.reload`; `useResource.js` pone `data=null` y `ProjectDetailPage.jsx` reemplaza el contenido por Cargando. Se desmonta ApplicationsManager, por lo que se pierde su aviso local y el botón al que debería volver el foco.

Mantener una zona de estado estable o elevar el aviso y el destino de foco. Corregir y verificar con respuesta simulada antes de una prueba con escrituras reales. No se aceptó/rechazó ninguna postulación durante esta revisión.

### P2 — Nombres de botones repetidos sin contexto

Se observaron en el árbol real “Postularme a este perfil” y “Darme de baja” repetidos. En organización aparecen “Aceptar”, “Rechazar”, “Editar búsqueda”, “Desasociar” y “Eliminar perfil”. Los encabezados permiten comprenderlos al leer secuencialmente, pero una lista de botones pierde esa relación.

Agregar contexto al nombre accesible manteniendo el texto visible: “Postularme como Diseño de experiencia de usuario”, “Darme de baja de Portal de donaciones” o “Aceptar postulación 1 para Diseño de experiencia de usuario”. No revelar la identidad de solicitudes anónimas. El diálogo de aceptación debería incluir también la referencia de solicitud, además del perfil.

Archivos: `ApplyToProfile.jsx`, `ApplicationsManager.jsx`, `CollaborationsPage.jsx`, `ProfileManagement.jsx` y `ProjectProgress.jsx`.

### P2 — Los regresos pierden filtros

En la prueba real del directorio se buscó “Lu”; al abrir el perfil, el enlace Volver a las colaboradoras apuntó a `/colaboradoras` sin `q`. El código tampoco conserva `id_perfil` o `page` al abrir un perfil o contactar desde los resultados. El regreso del detalle de proyecto también apunta al catálogo general, perdiendo el contexto de propios/compatibles/búsqueda.

Conservar un origen interno validado y ofrecer un regreso explícito a los mismos resultados. No depender únicamente del botón Atrás del navegador. Archivos: `CollaboratorsPage.jsx`, `CollaboratorDetailPage.jsx`, `ProjectCard.jsx` y `ProjectDetailPage.jsx`; revisar también MessagesPage para el contacto iniciado desde una búsqueda.

### P2 — El panel de colaboradora debe priorizar oportunidades accionables

`panelService.js` devuelve todos los compatibles entregados por la API y `MySpacePage.jsx` presenta los primeros tres. Pueden no tener búsquedas abiertas o estar finalizados; el catálogo enlazado sí filtra búsquedas abiertas. Es una inconsistencia comprobada en código, dependiente de los datos: en la sesión revisada se mostraron tres proyectos en curso.

Aplicar el mismo criterio de oportunidad abierta al resumen de colaboradora. Mantener el historial de proyectos propios de la organización y las colaboraciones aceptadas en sus pantallas correspondientes.

### P3 — Orientación por títulos y encabezados

- `document.title` se mantuvo igual en catálogo, login, panel y detalle. Dar un título específico por pantalla ayuda a reconocer dónde se está y distinguir pestañas.
- AuthLayout coloca un eslogan `h2` antes del `h1` de la tarea. Convertir el eslogan en texto de apoyo y conservar una jerarquía centrada en el formulario.
- Mensajes, avisos y creación usan títulos metafóricos. Mantener las frases como apoyo, con encabezados funcionales como “Mensajes”, “Avisos” y “Crear proyecto”.
- Durante la carga/error del detalle desaparece su encabezado principal. Conservar un `h1` estable y anunciar el estado sin borrar toda la orientación.
- Los resultados paginados necesitan una región semántica nombrada, no solo `aria-label` sobre `div` genérico.

### P3 — Orden de tareas al crear proyecto

El árbol lee primero título, descripción y Publicar proyecto deshabilitado; después el requisito de crear/elegir perfiles. La ayuda explica el bloqueo y existe el camino corto Usar un perfil existente, pero el usuario debe volver al formulario de publicación. Evaluar una agrupación que siga el orden de la tarea o un acceso claro a publicar tras agregar el perfil, sin introducir un asistente innecesario.

## Comportamientos que sí funcionaron en la prueba real

- Catálogo público con búsquedas abiertas, contador anunciado y tarjetas con nombres específicos.
- Foco en main al navegar y navegación privada distinta por rol.
- Persona sin habilidad requerida: explicación de qué falta y acción bloqueada, sin envío.
- Anonimato presentado como opción de participación pública; explicación de la identidad conocida por la organización al aceptar.
- Baja: diálogo identifica proyecto y permanencia; Cancelar recibe foco y Escape devuelve al botón de origen. No se ejecutó la baja.
- Creación de proyecto: regiones El proyecto/El equipo que buscan, alta de perfiles propios (se quitaron el selector de modelos y el aviso de perfiles compartidos).
- Organización: accesos visibles a revisar postulaciones, administrar perfiles y ver avances; solicitud anónima presentada sin cuenta Git.
- Diálogo de aceptación: título y descripción disponibles, foco inicial en Cancelar y cancelación con Escape. No se confirmó la decisión.
- Error de conexión del catálogo con Volver a intentar; recuperó los resultados después de levantar la API.

## Plan de corrección solo frontend

1. Retorno de login/registro y preservación de filtros; pruebas de regresión para ambos roles.
2. Avisos/foco estables al decidir y nombres accesibles contextuales, conservando anonimato.
3. Coherencia del panel con el catálogo, títulos por pantalla y encabezados funcionales.
4. Aplicar los ajustes de contraste/tamaño del informe anterior; repetir teclado, móvil, zoom y prueba real con lector de pantalla.

La auditoría no modificó la UI ni creó commits. Los defectos descritos siguen pendientes hasta su implementación y validación.
