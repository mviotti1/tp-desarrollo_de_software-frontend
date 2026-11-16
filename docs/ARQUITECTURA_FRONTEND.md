# Separación de responsabilidades

La referencia es la separación real de responsabilidades del backend de develop,
no una copia de sus carpetas ni de sus excepciones de dependencias.

## Dirección de dependencias

`app → páginas/contenedores → hooks → servicios → shared/api`

Los adapters son funciones puras utilizadas por hooks y servicios. `shared` no
importa features ni app. Las páginas pueden componer componentes y hooks de varias
features; los servicios pueden reutilizar consultas de otras features cuando
existe una dependencia funcional explícita y sin ciclos.

| Parte | Responsabilidad |
| --- | --- |
| app | Rutas, layout general y composición de funcionalidades |
| pages/components | Presentación, formularios, foco, selección y confirmaciones |
| hooks | Coordinación de carga, mutación, cancelación, reintento y recuperación parcial |
| services | Endpoints existentes, DTO de petición, paginación y respuestas HTTP |
| adapters | Conversión pura de IDs/códigos, modelos de presentación y filtros |
| shared | HTTP, sesión, errores, componentes y hooks reutilizables |

No se necesita un hook para cada evento ni capas vacías de controllers o
repositories. Un componente puede usar `useResource`/`useAction` para una operación
simple. La coordinación de varios pasos debe tener un hook del caso de uso.
En `useResource`, declarar todas las dependencias capturadas por el loader que
puedan cambiar la consulta. El estado visual local permanece cerca de su UI.

## Carpetas según tamaño de la feature

`auth`, `postulaciones` y `proyectos` conservan subcarpetas por responsabilidad
porque agrupan varios archivos de cada tipo. Las otras nueve features dejan sus
archivos directamente dentro de la feature: `colaboraciones`, `colaboradoras`,
`colectivos`, `habilidades`, `home`, `mensajes`, `notificaciones`, `panel` y
`perfiles`.

Por ejemplo, `mensajes/` contiene `MessagesPage.jsx`, `useMessages.js`,
`messageService.js` y `messages.css`. Se mantienen separados presentación,
coordinación, HTTP y estilo. Quitar subcarpetas no fusiona responsabilidades ni
habilita HTTP desde páginas/hooks. La verificación de capas reconoce también los
services por su nombre `*Service.js` y el adapter plano `perfiles/profileEditor.js`.

## Correcciones de la auditoría

- `sessionStore` reside en shared/session. El cliente HTTP no depende de auth.
  La limpieza por token y el comportamiento de 401/403 se mantienen.
- `SiteLayout` reside en app/layouts porque conoce roles y navegación.
- Los listados de colectivos usan un solo servicio paginado de la feature
  colectivos. Mi perfil deja de depender de proyectos y del catálogo de perfiles.
- ProjectsPage y ProfileManagement no conocen Axios ni endpoints. Los hooks
  coordinan sus operaciones y el reintento de perfiles parcialmente guardados.
- `profileToEditor` exige resolver todas las habilidades. Si alguna falta,
  bloquea la edición y el guardado; nunca elimina referencias silenciosamente.
- La identidad de quien se postula se carga una vez por detalle, compartida entre
  los formularios de todos los perfiles. No se conserva una caché global privada.
- Creación de habilidades, envío/revisión de postulaciones y gestión de avances
  tienen hooks de coordinación. Selección y foco siguen en los componentes.

La UI anticipa restricciones y presenta errores; el backend decide finalmente
permisos, propiedad, habilidades, cupos y estados. No se agregan endpoints ni se
implementan validaciones del servidor como sustituto de su autorización.

## Verificación por entrega

`test/architecture.test.js` detecta dependencias de shared hacia features/app,
acceso al transporte fuera de services/api y dependencias de servicios/adapters
hacia UI. Es un control de dependencias, no prueba de que toda decisión de diseño
sea correcta. La revisión humana comprueba responsabilidades y ciclos.

Los tests funcionales verifican además que una habilidad faltante no produzca
PATCH y que varios perfiles compartan una única carga de la colaboradora.
Los recorridos con DOM y HTTP simulados no equivalen a un E2E en navegador real.

Al preparar cada commit: incorporar también sus rutas, imports, links, estilos y
pruebas; ejecutar test/build sobre el estado acumulado de ese bloque. No dividir
solamente por carpetas ni asumir que compilar el árbol final valida los anteriores.
Las correcciones de código ya publicado se entregan como cambios nuevos; no se
reescribe el historial remoto. No crear commits ni push sin pedido del usuario.
