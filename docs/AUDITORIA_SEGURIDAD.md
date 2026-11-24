# Auditoría de seguridad del frontend y su integración

Fecha: 16/11/2026. Frontend revisado: `develop`, base `3093b8e`. Backend de contexto: `develop`, `5d4a657`, en `tmp/cambio-localidades-backend`.

## Alcance y conclusión

Revisión de código de sesión, cliente HTTP, rutas privadas, renderizado, enlaces, tratamiento de datos, configuración y dependencias. El backend se leyó para comprobar qué permisos y datos garantiza realmente la API. No se ejecutaron ataques, POST de prueba contra la API, seeds, modificaciones de registros ni cambios de código funcional. El único archivo creado por este auditor es este informe.

No se encontró una vulnerabilidad crítica o alta explotable demostrada en el frontend dentro del alcance revisado. Esto no certifica que la aplicación sea segura: se encontraron fugas concretas de datos de contacto en el backend y decisiones de autorización que requieren revisión del equipo. Ocultarlas en pantalla no corrige la respuesta HTTP.

## Hallazgos confirmados

### SEC-01 — Media: una notificación revela cuenta Git antes de una aceptación

**Evidencia del backend:** `src/services/colaboradoraService.js:182-183` entrega `colaboradora.cuentaGit` al construir el aviso de una colaboradora nueva compatible. `src/domain/notificacion.js:25-26` incorpora ese dato al texto que recibe el colectivo del proyecto.

**Contradicción:** el directorio utiliza `toDTOSinContacto` para ocultar cuenta Git, nombre y apellido a quienes aún no están autorizados. Sin embargo, una organización con un proyecto compatible puede recibir la cuenta Git por el aviso de alta, sin haber aceptado una postulación.

**Condición e impacto:** requiere que haya un proyecto/perfil compatible y una nueva colaboradora registrada. El aviso permite conocer un dato que el contrato trata como contacto restringido. La identidad puede haber sido divulgada antes incluso de una posterior postulación anónima.

**Prueba:** se invocó únicamente el generador de notificación con una cuenta ficticia, confirmando que la incluye. La ruta de creación y sus destinatarios se comprobaron por lectura; no se registró ninguna persona ni se generaron avisos reales.

**Corrección a evaluar por el equipo de backend:** construir el aviso con alias público o un identificador autorizado y un enlace al perfil público; liberar contacto únicamente según la política de acceso. No intentar eliminar la cuenta Git del texto en frontend como supuesto control de seguridad.

### SEC-02 — Media: un error de mensajería revela cuenta Git

**Evidencia del backend:** `src/services/mensajeService.js:56-60` arroja un `UnprocessableEntityError` que incluye `colaboradora.cuentaGit` cuando `aceptaNotificaciones === false`. `src/middlewares/errorHandler.js:8-14` devuelve el mensaje del error al cliente. El emisor se autentica como colectivo, pero no tiene que haber aceptado previamente a esa destinataria.

**Condición e impacto:** un colectivo conoce el ID público de una colaboradora que no acepta avisos e intenta contactarla. El rechazo puede revelar su cuenta Git aunque el listado se la haya ocultado. La UI evita seleccionar personas que no aceptan mensajes, pero un cliente HTTP puede llamar a la API igualmente.

**Prueba:** se llamó a `validarMensaje` con un objeto ficticio, sin construir repositorios ni realizar consultas/escrituras. Se confirmó el error 422 y la inclusión de la cuenta ficticia. No se enviaron mensajes a personas reales.

**Corrección a evaluar por backend:** usar un mensaje de rechazo sin contacto privado. Revisar también los errores de colaboración que interpolan cuenta Git antes de concluir una aceptación (`src/services/colaboracionService.js:59,66`). No se probó dinámicamente ese segundo recorrido.

## Riesgos de diseño y endurecimiento, separados de los hallazgos anteriores

### SEC-03 — Media condicionada: cualquier colectivo puede modificar perfiles compartidos

`backend/src/routes/perfilRouter.js:23-24` exige autenticación y rol colectivo para PATCH/DELETE. `src/controllers/perfilController.js:25,32` llama al servicio con el ID del perfil, sin identidad del solicitante; `src/services/perfilService.js` no valida propietario. Los IDs se obtienen del catálogo público.

El diseño actual trata los perfiles como un catálogo compartido. Si el equipo pretende que todos los colectivos tengan permiso global de edición, este comportamiento es una decisión explícita, no un bypass demostrado. Si se espera aislamiento entre organizaciones, falta autorización por recurso: una organización podría alterar o eliminar un perfil utilizado por otra. La advertencia visual al reutilizar perfiles no impide llamadas directas.

Definir la política antes de cambiarla. Si debe haber aislamiento, requiere contrato/validación en backend; una condición de visibilidad del frontend no basta. No se modificó ni eliminó ningún perfil durante la auditoría.

Estado actual: los perfiles ya no se comparten. El backend rechaza con 409 crear o asociar un perfil que ya usa otro proyecto, y los que estaban compartidos se separaron en la base. Sigue pendiente la autorización por recurso: PATCH/DELETE /perfiles/:id todavía no verifica que el perfil sea de un proyecto del colectivo que pide.

### SEC-04 — Media condicionada al despliegue: no se observa limitación de intentos en la aplicación

`backend/src/routes/authRouter.js:12` y el montaje de `src/index.js` no muestran throttling para login. Los registros y `POST /habilidades` también son públicos. Esto facilita intentos repetidos de credenciales o creación de contenido si el servicio se expone sin controles adicionales.

No se ejecutaron intentos masivos. No se verificó si el proveedor/reverse proxy ya aplica límites. Revisar rate limiting y cuotas del lado servidor o infraestructura antes del despliegue. Deshabilitar botones durante una petición ayuda a la UX, pero no limita a un atacante.

### SEC-05 — Endurecimiento pendiente: sesión accesible a JavaScript y encabezados de producción

- `src/shared/session/sessionStore.js:38,67` guarda el bearer en `localStorage`, que persiste hasta el vencimiento del token o el cierre de sesión. Cualquier XSS ejecutado en el mismo origen podría leerlo. No se encontró un punto XSS explotable en el código revisado; el almacenamiento por sí solo no demuestra robo de sesión. Mantener un origen sin scripts no confiables y estudiar una política CSP de producción. Un cambio a cookies HttpOnly implicaría coordinar la autenticación con backend, fuera del alcance actual.
- El frontend decodifica el JWT y comprueba coherencia/vencimiento, pero no verifica su firma. Es correcto para presentar la UI siempre que la API sea la autoridad: `backend/src/config/jwt.js:30` verifica HS256 explícito. Manipular `localStorage` podría cambiar pantallas locales, pero no debería autorizar operaciones en la API. Los permisos deben probarse también con peticiones adversarias controladas en un entorno de prueba.
- No hay configuración de hosting que permita verificar CSP, HSTS, `frame-ancestors` o `X-Content-Type-Options` en producción. Su ausencia en `index.html` no prueba que el servidor de despliegue no los vaya a enviar. Definirlos y comprobarlos al desplegar.
- `VITE_API_URL` y todas las variables Vite expuestas al bundle son públicas. No deben contener claves de base de datos, secretos JWT ni credenciales. El HTTP de localhost no se considera por sí solo un defecto de producción; usar HTTPS para frontend/API públicos.
- `backend/src/index.js:17` usa `cors()` con origen amplio. El bearer no se comparte automáticamente entre orígenes: esto no demuestra CSRF ni acceso a sesiones ajenas. Aun así, definir orígenes permitidos según el despliegue real.

## Dependencias

Comandos ejecutados sin instalar ni actualizar paquetes:

| Repositorio | Comando | Resultado en esta revisión |
| --- | --- | --- |
| Frontend | `npm audit --json` | 0 vulnerabilidades notificadas, incluidas dependencias de desarrollo |
| Backend de contexto | `npm audit --omit=dev --json` | 0 vulnerabilidades notificadas en dependencias de producción |
| Backend de contexto | `npm audit --json` | 22 paquetes afectados: 20 moderados y 2 bajos; corresponden al árbol de herramientas de desarrollo |

Los 22 paquetes no equivalen a 22 fallos independientes del producto en ejecución: hay propagación por las cadenas de Jest, ESLint y Swagger. Entre los avisos raíz aparecen [glob](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4), [minimatch](https://github.com/advisories/GHSA-g3hv-75wg-m249) y [deepmerge](https://github.com/advisories/GHSA-gcqx-w48m-w2h4). Evaluar actualizaciones en el repositorio backend y volver a ejecutar sus tests; no se ejecutó `npm audit fix` ni se cambiaron lockfiles. El resultado de audit es una fotografía del registro de advisories y no prueba ausencia de vulnerabilidades desconocidas.

## Controles que ya están presentes

- Renderizado de datos mediante JSX. No se encontraron usos de `dangerouslySetInnerHTML`, `document.write`, `eval` ni `new Function` en `src`; mensajes, descripciones y errores se presentan como texto.
- `ProjectProgress.jsx:6-16` admite solo enlaces `http:`/`https:` y usa `rel="noreferrer"` al abrir otra pestaña. No se aceptan `javascript:` o `data:` en esos enlaces. Son enlaces externos del proyecto, no recursos que el servidor descargue por esa acción.
- `httpClient.js:11-17` agrega bearer únicamente a llamadas marcadas privadas. Un 401 privado borra solo la sesión del token correspondiente; un 403 no cierra otra sesión ni simula éxito.
- `ProtectedRoute` limita la navegación por sesión/rol y recrea el contenido privado al cambiar token. La autorización efectiva se revisa en el servidor; los controllers usan la identidad autenticada para emisor/dueño.
- El backend verifica firma/vencimiento JWT, limita el algoritmo a HS256 y usa bcrypt para contraseñas. El hash tiene `select:false` y el DTO de usuario no lo devuelve. El login utiliza un error genérico para credenciales inválidas.
- El DTO de login es estricto y exige strings. Los repositorios examinados construyen filtros concretos y no pasan directamente todo el body a Mongo. No se encontró una inyección NoSQL demostrable en los recorridos revisados; no se hizo una auditoría exhaustiva de cada consulta.
- `.env`, variantes locales y `tmp/` están ignorados; solo `.env.example` figura entre archivos de entorno versionados del frontend. La búsqueda de patrones de URI Mongo/secretos/claves privadas en archivos actualmente versionados no encontró coincidencias. No se certifica todo el historial ni archivos locales ignorados, y no se copiaron valores sensibles al informe.
- No se observó un flujo que envíe contraseñas al almacenamiento del navegador o a query params. El retorno del login limita destinos a rutas locales; su problema de navegación observado pertenece a la auditoría UX y no constituye por sí mismo un redirect externo explotado.

## Pruebas y límites

- Frontend: `node --test test/auth.test.js`, **5/5 aprobadas**.
- Backend de contexto: suites de autenticar, autorizar, authService y usuarioService, **22/22 aprobadas**; usan dependencias simuladas.
- Dos comprobaciones con datos ficticios confirmaron las inclusiones de cuenta Git descritas en SEC-01 y SEC-02. No accedieron a MongoDB.
- No se hicieron pentest externo, fuerza bruta, fuzzing, pruebas de carga, ataques contra usuarios, verificación de infraestructura productiva ni una revisión completa de todas las condiciones concurrentes del backend.

## Orden propuesto

1. Llevar al equipo de backend las fugas de contacto SEC-01/02 y definir la política de perfiles compartidos SEC-03.
2. Revisar límites de uso y configuración de hosting antes de exponer el sistema públicamente.
3. Tratar los advisories de desarrollo del backend en una actualización separada, con sus pruebas.
4. Mantener los controles de renderizado y sesión del frontend, y añadir pruebas de seguridad dirigidas al incorporar nuevas pantallas/endpoints.

No hay cambios funcionales, commits ni pushes asociados a esta auditoría.
