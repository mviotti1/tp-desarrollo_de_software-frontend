# Skeletons que anticipan el contenido

Rama: `feature/mejora-skeletons`. Sin cambios en endpoints ni backend.

Los skeletons anteriores repetían tres tarjetas genéricas para casi todas las consultas. Ahora cada área conserva la disposición del contenido real:

- Proyectos: misma clase project-grid y project-card, icono/estado, organización, título, descripción, habilidades y enlace. El catálogo anticipa una fila; no inventa la cantidad total de resultados.
- Detalle de proyecto: encabezado, accesos, equipo y columnas reales de perfiles/avance. Se reutilizan las clases responsive de la pantalla.
- Personas y colaboraciones: tarjetas en sus propias grillas; perfil/cuenta e historial usan content-section.
- Avisos y mensajes: filas o tarjetas según su presentación final; postulaciones y equipo respetan la disposición de sus respectivos paneles.
- Registro: se conservan los campos reales, editables mientras cargan las opciones. Solamente localidad y habilidades tienen placeholders. La selección del catálogo sigue validándose y el envío permanece bloqueado durante la carga.
- Creación de proyecto: se conserva el formulario; se reemplazan temporalmente solo las opciones de habilidades o el selector del modelo.
- Consultar elegibilidad para postularse muestra un bloque compacto, sin tres tarjetas dentro de cada perfil.

LoadingSkeleton centraliza el anuncio de carga y oculta las formas decorativas del árbol accesible. No tiene controles interactivos ni demora artificial. La preferencia de movimiento reducido desactiva también los pseudo-elementos de la animación wave. ResourceFeedback permite recibir un placeholder de la feature sin que shared dependa del negocio.

La posición y la estructura se aproximan a las reales, pero no se conoce de antemano el número de resultados ni la longitud de cada título o mensaje. Tampoco se inventa una cantidad de integrantes o porcentaje de progreso antes de recibirlo. Por eso no se garantiza altura idéntica ni ausencia total de desplazamiento.

Verificación: pruebas de interacción con respuestas demoradas para conservar texto escrito y garantizar placeholders sin controles falsos; compilación; comparación en navegador con latencia controlada contra API local, en 1280×900 y 390×844. No se escriben datos en la base durante esa comparación.

Resultado final: 67 pruebas aprobadas y build correcto. La comparación visual no detectó desbordes horizontales ni errores de ejecución en escritorio/móvil. El comienzo de la grilla del catálogo quedó a 2 px de la posición final en los dos anchos verificados. Entrega en feature/mejora-skeletons, integrada a develop mediante merge --no-ff por pedido del usuario.
