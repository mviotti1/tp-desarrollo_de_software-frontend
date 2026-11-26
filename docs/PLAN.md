# Estado y continuación del frontend

Se separaron e integraron las entregas de proyectos, postulaciones/colaboraciones,
contacto/mensajes y cuenta/avisos. La base se incorporó desde feature/inicio.
Consultar ENTREGAS.md y REVISION_EN_4_COMMITS.md para alcance y validación.

GitHub Actions ejecuta tests y compilación en pushes y merges a develop,
y en pull requests cuyo destino sea develop.

Próximos trabajos exclusivamente frontend:
- E2E completo con escrituras de prueba controladas, además de DOM/HTTP simulados.
- Revisiones de accesibilidad y responsive al incorporar pantallas.
- Optimizar la descarga inicial separando el código por pantalla.
- Preparar despliegue y configurar la URL del backend.

Los faltantes de API y el proveedor externo de ubicaciones se documentan en
CONSIGNA_Y_PLAN_FRONTEND.md; no se cubren inventando endpoints.
