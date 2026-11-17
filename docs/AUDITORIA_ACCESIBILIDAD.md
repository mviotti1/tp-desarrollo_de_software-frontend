# Auditoría de accesibilidad

Fecha: 16/11/2026. Código revisado: develop, commit 3093b8e.
Requisito del TP: contraste adecuado, etiquetas ARIA, navegación por teclado y textos y botones suficientemente grandes para móviles.

## Conclusión

Cumplimiento parcial. Hay una base accesible implementada, pero quedan correcciones y validaciones antes de afirmar cumplimiento completo. Auditoría independiente de solo lectura y comprobación puntual en navegador real; no se modificó el código funcional.

## Hallazgos pendientes

1. **P2 — Contraste del texto secundario de portada.** En `src/shared/styles/global.css:198`, `.hero-note` usa `#747b6f` sobre `#f7f5ee`, con fuente de 11 px. La relación calculada es 4,01:1; el texto “Distintas habilidades” no alcanza 4,5:1. Oscurecer el color.
2. **P2 — Legibilidad y superficies táctiles móviles.** Ayudas de 11 px (`src/features/auth/styles/auth.css:95`), rol de 9 px (`:443`), solapas de 11 px (`src/shared/styles/workspace.css:341`) y enlaces secundarios de 12 px (`:166`). En el formulario real se midieron inputs de 14 px, selectores de 13 px, botón Sumate de 39 px de alto y botones de contraseña de 41 px. Ampliar tipografía y objetivos táctiles donde corresponda. Estos valores no implican por sí solos una infracción WCAG: no existe un mínimo universal de fuente, y 44 × 44 px corresponde al criterio mejorado, no al mínimo AA general.
3. **P2 condicionado — Delimitación de controles.** Borde de inputs `#bfcbb3` sobre `#fffef9`: 1,68:1 (`src/features/auth/styles/auth.css:82`). Borde de selectores `#a8ba98` sobre `#fffdf7`: 2,04:1 (`src/shared/styles/select.css:15`). Reforzarlos si son la información visual necesaria para identificar el control; no todo borde decorativo requiere 3:1.
4. **P3 — Nombre semántico de resultados paginados.** `ProjectsPage.jsx:109` y `CollaboratorsPage.jsx:96` usan `aria-label` en un `div` genérico. Usar una región semántica nombrada para que el destino del foco se anuncie de forma fiable.

## Aspectos presentes y comprobaciones

- Labels asociados mediante `htmlFor` e `id`, ayudas y errores mediante `aria-describedby` y `aria-invalid`.
- Botones de contraseña con nombre accesible y `aria-pressed`.
- Navegaciones nombradas, salto al contenido, foco al cambiar de ruta y enlaces reales en tarjetas.
- Selectores Radix y diálogos nativos con nombres y descripciones; estados con `role="status"` y `role="alert"`.
- Foco visible y preferencia de reducción de movimiento.
- Contrastes calculados: texto base 11,16:1; blanco sobre verde del botón 9,46:1; ayudas del formulario 5,07:1; foco 5,60:1.
- Agente auditor: `node --test test/ui-flow.test.js`, 19/19 pruebas aprobadas. Son pruebas DOM simuladas.
- Navegador real, registro de organización: Enter abre el selector, flechas recorren opciones y Escape lo cierra devolviendo el foco al control; contorno visible de 3 px. A 390 px no se observó desborde horizontal en ese formulario. No se envió el registro ni se modificó la base.

## Validaciones que todavía faltan

Recorrido exhaustivo de todas las pantallas y estados con teclado, lector de pantalla real, zoom 200/400 %, revisión de contraste completa y repetición de medidas tras corregir los hallazgos. La presencia de ARIA o las pruebas aprobadas no certifican por sí solas accesibilidad completa.

## Referencias

- [W3C: contraste mínimo](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html): 4,5:1 para texto normal, con excepciones definidas en el criterio.
- [W3C: tamaño mínimo del objetivo](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html): 24 × 24 px en AA, con excepciones de separación, equivalencia y otras; el criterio mejorado utiliza 44 × 44 px.
