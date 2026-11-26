# Entregas del frontend

La base de inicio, catálogo, login y registro se integró desde feature/inicio a develop.
GitHub Actions ejecuta npm ci, npm test y npm run build en cada push a develop,
incluidos los merges, y en pull requests cuyo destino sea develop.

## feature/proyectos

- Primer commit: infraestructura compartida, sesión independiente de auth,
  layout en app, controles reutilizables y verificaciones de capas.
- Verificación del primer commit: 13 pruebas aprobadas y compilación correcta.

- Segundo commit: catálogo paginado, creación con perfiles nuevos/existentes, alta de habilidades, detalle, gestión de perfiles y avances.
- Verificación del bloque: 22 pruebas aprobadas y compilación correcta.

## feature/postulaciones

Postulaciones, anonimato y colaboraciones. Verificación: 29 pruebas y compilación correcta.

## feature/contacto

Búsqueda, contacto y mensajes. Verificación: 32 pruebas y compilación correcta.

## feature/cuenta

Cuenta, avisos y cierre de integración. Verificación: 53 pruebas y compilación correcta.

## mejora/recorridos

Accesos visibles a perfiles, revisión de postulaciones y administración desde el
detalle. Nombre de la organización y página independiente de avances con retorno
al proyecto; reutiliza los endpoints y componentes existentes. El cierre del
proyecto queda en administración con su confirmación.

Verificación: 57 pruebas aprobadas, compilación y revisión en navegador real del
login de organización, accesos por tarea, historial público y vista móvil. Las
pruebas no modifican la base. Ver CONSIGNA_Y_PLAN_FRONTEND.md para los límites.
