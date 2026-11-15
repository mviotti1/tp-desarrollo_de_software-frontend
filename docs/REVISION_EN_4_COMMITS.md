# Revisión de cuatro features

La base de inicio/login se integró desde feature/inicio a develop. Las ramas
posteriores se conservan en GitHub después del merge.

| Rama | Alcance | Pruebas del estado acumulado |
| --- | --- | ---: |
| feature/proyectos | Creación con perfiles nuevos/existentes, habilidades, catálogo, detalle y avances | 22 |
| feature/postulaciones | Postulaciones, anonimato, decisiones y colaboraciones/baja | 29 |
| feature/contacto | Búsqueda y contacto autorizado, directorio y mensajes | 32 |
| feature/cuenta | Perfil/organización, avisos, registro opcional, panel y navegación final | 53 |

La primera rama contiene un commit separado de infraestructura compartida,
validado con 13 pruebas: sesión en shared, layout en app, controles y dependencias.
Cada entrega incluye sus rutas, imports, links, estilos y pruebas; no necesita
los bloques siguientes para compilar.

Los tests y la compilación se comprobaron antes de cada integración.
La revisión final verificó shared independiente, HTTP en servicios, ausencia de
ciclos, DTO y roles contra el backend y notificaciones solo GET/PATCH.
Ver ARQUITECTURA_FRONTEND.md y UI_Y_FLUJOS.md.

Los tests de interacción usan DOM/HTTP simulados. También se revisó navegación
con backend real en escritorio/móvil sin escribir recursos de prueba. Sigue
pendiente el E2E completo con escrituras controladas. El build informa un aviso
no bloqueante de tamaño del bundle, incluido en el plan de optimización.

.github/workflows/pruebas.yml instala dependencias y ejecuta npm test y
npm run build en cada push a develop, incluidos merges, y en PRs hacia develop.
No requiere secretos del backend ni MongoDB.
