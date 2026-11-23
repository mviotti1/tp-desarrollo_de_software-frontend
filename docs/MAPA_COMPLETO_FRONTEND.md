# Mapa del frontend: qué hace cada carpeta y cada archivo

Revisión: 16/11/2026. Repositorio: `C:/Users/juani/frontend`. Base: develop, `eab4b0f`, con cambios locales de componentes, avisos y proyectos posteriores. Este documento describe el código que existe, incluidas sus limitaciones; no una arquitectura futura.

## Cómo leer este mapa

Una página React no devuelve un archivo HTML completo: devuelve JSX, que React convierte en elementos de la página dentro de `#root`. Cuando abajo dice que un archivo “dibuja” una pantalla, significa que devuelve esa estructura visual y sus controles.

- **`pages/`**: pantallas asociadas a una ruta; componen formularios, tarjetas, listados y mensajes.
- **`components/`**: piezas visuales reutilizables dentro de una o varias pantallas. Reciben datos y callbacks mediante props.
- **`hooks/`**: funciones React que coordinan estado, carga, errores y operaciones. No devuelven HTML: devuelven datos y funciones que usa la UI.
- **`services/`**: hacen solicitudes HTTP y preparan sus resultados. No dibujan pantallas. Un botón normalmente llama a un hook y este llama al service.
- **`adapters/`**: transformaciones/cálculos sin HTTP ni JSX, por ejemplo convertir IDs en títulos o decidir si una búsqueda sigue abierta.
- **`styles/`**: CSS. Modifican presentación y estados visuales; no guardan datos ni deciden permisos de servidor.
- **`app/`**: arma la aplicación, sus rutas, el marco compartido y el foco al navegar.
- **`shared/`**: herramientas comunes a las features, sin depender de ellas.
- **`features/`**: módulos del negocio. `perfiles` significa puestos buscados por un proyecto, mientras que `auth/pages/MyProfilePage` muestra la cuenta de la persona u organización.

No todas las features necesitan todas las carpetas: `colectivos`, por ejemplo, solo tiene un servicio compartido de consulta porque su registro y consulta de cuenta se componen en auth.

La estructura actual es mixta: `auth`, `postulaciones` y `proyectos` mantienen las
subcarpetas anteriores. Las otras nueve features tienen sus archivos directamente
en la raíz de cada feature, sin unir su código. Por ejemplo, en `mensajes/` están
la página, el hook, el service y el CSS. Los nombres `use...`, `...Service`,
`...Page` y la extensión CSS siguen identificando responsabilidades.

## Primero: cómo arranca y cómo llega a una pantalla

```text
Navegador abre index.html
  → carga src/main.jsx
  → AuthProvider aporta sesión + BrowserRouter interpreta URL
  → App decide qué página corresponde
  → SiteLayout dibuja encabezado, navegación, main y pie
  → página de la feature dibuja el contenido de la tarea
```

Ejemplo: abrir `/proyectos/nuevo` termina en `CreateProjectPage`, pero antes pasa por `ProtectedRoute`, que exige sesión de organización. Abrir `/proyectos/:id` es público; la misma pantalla muestra acciones diferentes según el rol y la propiedad del proyecto.

## Archivos de la raíz y configuración

| Archivo | Qué contiene y para qué se usa |
| --- | --- |
| `index.html` | Documento HTML inicial: metadatos, título general, contenedor `root` y entrada a `src/main.jsx`. No contiene el HTML escrito a mano de cada pantalla. |
| `package.json` | Nombre del proyecto, dependencias y scripts. `dev` inicia Vite; `build` genera producción; `preview` sirve esa compilación; `test` ejecuta los archivos de `test/`. React, Router, Axios, Lucide y Radix se declaran acá. |
| `package-lock.json` | Versiones exactas resueltas de dependencias y subdependencias. Permite reproducir la instalación con `npm ci`; no se edita manualmente para cambiar una funcionalidad. |
| `vite.config.js` | Configuración de Vite y del procesamiento de React. Afecta el servidor de desarrollo y la compilación, no los endpoints del negocio. |
| `.env.example` | Ejemplo público de variables necesarias, como `VITE_API_URL`. La copia local `.env` define a qué backend se conecta Axios. Las variables `VITE_` llegan al navegador y no deben contener secretos. |
| `.gitignore` | Define lo que Git debe ignorar: dependencias, compilación, archivos locales, temporales y acuerdos locales. No elimina archivos ya versionados. |
| `.github/workflows/pruebas.yml` | GitHub Actions: ante push a develop o PR hacia develop instala con `npm ci`, ejecuta `npm test` y compila. No despliega la web ni modifica la base. |
| `README.md` | Entrada de lectura del proyecto: instalación, ejecución y enlaces a documentación. No participa de la ejecución de React. |

## `src/`: entrada y composición global

### `src/main.jsx`

Monta React en el elemento `root` de `index.html`. Envuelve la aplicación con el proveedor de autenticación y el router e importa los estilos comunes. Es el punto de entrada del navegador; no consulta proyectos ni registra cuentas por sí mismo.

### `src/app/`

| Archivo | Qué gestiona | Cuándo interviene |
| --- | --- | --- |
| `src/app/App.jsx` | Tabla de rutas y elección de páginas. Incluye acceso público, grupo privado, creación exclusiva de colectivo y pantalla 404. `ProjectDetailRoute` recrea detalle/historial al cambiar proyecto o token. | Cada vez que la URL determina una pantalla. No contiene HTTP ni el formulario completo de cada feature. |
| `src/app/layouts/SiteLayout.jsx` | JSX del marco común: logo, Explorar proyectos, Cómo funciona, acceso/registro o Mi espacio/Salir, solapas por rol, salto al contenido, main y pie. | En todas las pantallas. Al tocar Salir llama a `logout` y navega al login. |
| `src/app/layouts/MobileAccountMenu.jsx` | Botón hamburguesa del encabezado móvil y diálogo lateral desde la derecha, con identidad, enlaces por rol y Cerrar sesión al pie. Usa un portal y el diálogo nativo para mantener foco/modalidad; se cierra al navegar, con Escape, la X o el fondo exterior. | Reemplaza las solapas y los botones de cuenta del encabezado en móvil. Recibe las mismas secciones del layout; no hace HTTP ni agrega permisos. |
| `src/app/hooks/useRouteFocus.js` | Enfoca main al cambiar la ruta y desplaza al inicio si no hay ancla. | Después de navegar. Los cambios de query params no reinician el foco del buscador ni el scroll del listado. |

## `src/shared/`: piezas comunes

### API y sesión

| Archivo | Qué gestiona | Relación con acciones de la web |
| --- | --- | --- |
| `src/shared/api/httpClient.js` | Instancia Axios: URL base, timeout, JSON e interceptores. Adjunta Bearer solo en solicitudes marcadas `requiresAuth`; bloquea privadas sin sesión válida y limpia la sesión correspondiente ante un 401 privado. | Lo usan los services al ingresar, publicar, postularse, consultar mensajes, etc. Es el lugar central para cambiar la configuración HTTP. No reemplaza los permisos del backend. |
| `src/shared/api/apiError.js` | Convierte errores de conexión, timeout, permisos o mensajes del backend en texto utilizable por la UI. | Los hooks/páginas lo llaman al fallar una operación para mostrar error y permitir reintento. |
| `src/shared/session/sessionStore.js` | Sesión en memoria y localStorage, sincronizada entre pestañas con el evento storage. Lee claims del JWT, rol, ID y vencimiento; notifica suscriptores, guarda o borra sesión y evita que un 401 de un token antiguo borre una sesión nueva. | Después del login, al salir o al vencer la sesión. Decodificar claims en el navegador no valida la firma: la autorización efectiva la hace el backend. |

### Componentes compartidos

| Archivo | Qué dibuja o devuelve | Quién lo utiliza / acción asociada |
| --- | --- | --- |
| `src/shared/components/FormField.jsx` | `FormField`: label enlazado al control, input o contenido hijo, ayuda/error y atributos accesibles. `PasswordField`: input de contraseña con estado visible/oculto. | Formularios de login, registro, mensajes, perfiles y avances. El botón del ojo solo cambia la visualización; no envía ni cambia la contraseña. |
| `src/shared/components/SelectInput.jsx` | Selector estilizado Radix con trigger, opciones en portal, valor, estados required/disabled, nombre para FormData y error de validación. | Tipo de organización, provincia/localidad, perfil existente, modalidad, destinataria. La selección comunica un valor al formulario; el selector no hace HTTP. |
| `src/shared/components/ConfirmDialog.jsx` | Diálogo nativo con título, explicación, Cancelar y Confirmar; pending/error, foco inicial en Cancelar y Escape. | Decisiones de postulación, baja, eliminación/desasociación y cierre de proyecto. La operación concreta llega por `onConfirm`; el componente no conoce el endpoint. |
| `src/shared/components/ResourceFeedback.jsx` | Cargando como status o error como alert con Volver a intentar. | Páginas que usan recursos. El botón ejecuta el callback de reintento que le pasa el consumidor. |
| `src/shared/components/Pagination.jsx` | Rango de resultados y botones Anterior/Siguiente del paginado local. Relaciona botones con resultados y enfoca/desplaza el contenedor al cambiar página. | Catálogo de proyectos y directorio de colaboradoras. Mensajes, avisos y postulaciones tienen sus barras de paginación en la propia feature. |

### Hooks, utilidades y CSS

| Archivo | Qué devuelve o contiene | Uso concreto |
| --- | --- | --- |
| `src/shared/hooks/useResource.js` | `data`, `loading`, `error` y `reload` para un loader cancelable. | Consultas de detalle, catálogos y cuenta. Actualmente borra data al recargar: puede desmontar contenido y es un punto pendiente de la auditoría de foco/avisos. |
| `src/shared/hooks/useAction.js` | `pending`, `error` y `run(operation)`, que evita doble ejecución y devuelve éxito/fallo. | Guardar/eliminar perfiles, avances o cerrar proyecto. El endpoint viene de la función recibida. |
| `src/shared/hooks/useClientPagination.js` | Página normalizada, items visibles, totales y `changePage`, conectados al query param `page`. | Después de filtrar un array de proyectos/personas. Conserva los demás filtros y corrige páginas inválidas. |
| `src/shared/utils/paginate.js` | Cálculo puro del recorte de una lista, límites y totales; tamaño por defecto de nueve. | Es llamado por el hook anterior. No conoce React, URL ni servidor. |
| `src/shared/styles/global.css` | Fuentes, paleta, estructura base, portada, encabezado/pie, botones, tarjetas, buscador, foco, salto al contenido, responsive y movimiento reducido. | Apariencia general; varias clases se comparten entre portada y catálogo. |
| `src/shared/styles/workspace.css` | Solapas de libro, espacio privado, detalle, perfiles, miembros, progreso, diálogos, paginación, superficies enlazables y accesos por tarea. | Pantallas de trabajo tras ingresar y detalle/historial públicos. |
| `src/shared/styles/select.css` | Trigger, portal, opciones, selección, foco, error y scroll del selector compartido. | Todos los `SelectInput`, para que no dependan del desplegable visual por defecto del navegador. |

## `src/features/auth/`: acceso, registro y cuenta propia

### Componentes, contexto y hooks

| Archivo | Responsabilidad concreta | Ejemplo de intervención |
| --- | --- | --- |
| `src/features/auth/components/AuthLayout.jsx` | JSX compartido de las pantallas de acceso: columna ilustrativa/eslogan, regreso, tarjeta, título, descripción y contenido hijo; `wide` amplía el registro. | Login y registro lo usan para no repetir toda su estructura visual. |
| `src/features/auth/components/ProtectedRoute.jsx` | Sin sesión redirige a ingresar guardando pathname+query; con rol incorrecto explica la restricción; con permiso devuelve Outlet. Reinicia contenido privado cuando cambia token. | Visitante abre Mensajes, o una colaboradora intenta Crear proyecto. |
| `src/features/auth/context/AuthProvider.jsx` | Contexto con `session`, `startSession` y `logout`, suscrito al store. Programa vencimiento y lo verifica al recuperar foco de ventana. | Al entrar actualiza menú y páginas privadas; al vencer evita mantener una sesión aparentemente válida. |
| `src/features/auth/hooks/useAuth.js` | Devuelve el contexto de autenticación y detecta uso fuera de su provider. | Layout, páginas y controles consultan rol/ID o ejecutan logout. No hace POST de login. |
| `src/features/auth/hooks/useRegistration.js` | Carga catálogos por rol, pending, errores generales/por campo, reintento y envío de registro; permite agregar una opción recién creada. | Crear cuenta y Volver a intentar en el registro. Coordina service y UI sin dibujar los campos. |
| `src/features/auth/hooks/useMyProfile.js` | Recurso de cuenta propia dependiente del token, mediante `getMyProfile`. | Al abrir Mi perfil o Nuestra organización; devuelve carga, datos, error y reintento. |

### Páginas

| Archivo | Qué estructura visual retorna | Qué hace al interactuar |
| --- | --- | --- |
| `src/features/auth/pages/LoginPage.jsx` | Usuario, contraseña, botón de mostrarla, Ingresar, errores, confirmación de cuenta creada y enlace a registro. | Ingresar llama a `authService.login`, guarda sesión e intenta volver a `state.from` o Mi espacio. Hay un retorno no confiable auditado por competir dos redirecciones. |
| `src/features/auth/pages/RegisterChoicePage.jsx` | Dos tarjetas: Quiero colaborar y Somos una organización; enlace a login. | Elegir una lleva al formulario por rol. No registra todavía ni hace POST. |
| `src/features/auth/pages/RegisterPage.jsx` | Organización: nombre/causa/tipo/ubicación/dirección. Colaboradora: alias, Git, presentación, datos opcionales, habilidades y preferencia de mensajes. Ambos: usuario y contraseñas. | Construye DTO, valida campos y coincidencia de contraseñas, usa el hook de registro y lleva al login con usuario precompletado. Filtrar localidades no crea ni modifica ubicaciones. |
| `src/features/auth/pages/MyProfilePage.jsx` | Datos guardados de la propia organización o colaboradora y aviso de disponibilidad de edición. Para colectivo incluye Ver proyectos. | Consulta la cuenta. Ver proyectos abre `/proyectos?propios=true`. Editar abre MyProfileEditor; guardar usa el PUT de cuenta propia disponible desde ff903bd. |

### Servicios y estilos

| Archivo | Funciones y llamadas | Acción visible relacionada |
| --- | --- | --- |
| `src/features/auth/services/authService.js` | `login(credentials, signal)` → `POST /login`; valida respuesta y devuelve datos de sesión. | Botón Ingresar. No guarda la sesión: eso se hace después desde el flujo de login/provider. |
| `src/features/auth/services/registrationService.js` | `getRegistrationCatalogs`: GET localidades+provincias para colectivo o habilidades para persona. `register`: POST `/colectivos` o `/colaboradoras`. | Abrir el registro, reintentar catálogo y Crear cuenta. La URL del proveedor geográfico se resuelve en backend; acá se usa `/ubicaciones/...`. |
| `src/features/auth/services/myProfileService.js` | `getMyProfile`: busca colectivo por ID de sesión en catálogo completo o delega en cuenta de colaboradora. | Abrir la solapa de cuenta. Devuelve datos, no JSX. |
| `src/features/auth/styles/auth.css` | Columnas/tarjetas de acceso, campos, ayudas, errores, contraseña, elección de cuenta, registro, encabezado de sesión y parte del panel; adaptación móvil. | Presentación de las pantallas anteriores. Las fuentes pequeñas señaladas en auditoría están en este CSS. |

## `src/features/home/`: portada pública

### `src/features/home/HomePage.jsx`

Dibuja la portada: presentación, enlaces para explorar/sumarse, ilustración, búsqueda, vista previa de proyectos y explicación de cómo funciona. Usa `useProjects` para datos reales y `ProjectCard` para cada proyecto. La vista previa se limita; el enlace al catálogo conserva `q`. Sesión determina si el llamado final lleva a registro o Mi espacio. No crea proyectos ni calcula los permisos de sus acciones.

## `src/features/proyectos/`: catálogo, creación y detalle

### Páginas

| Archivo | Qué dibuja | Acción y colaboración con otros archivos |
| --- | --- | --- |
| `src/features/proyectos/pages/ProjectsPage.jsx` | Catálogo con título por contexto, búsqueda, filtro de compatibles para persona o propios para colectivo, contador, tarjetas y paginación. | Lee/escribe `q`, `compatibles`, `propios`, `page`; llama `useProjectCatalog`. Catálogo público ofrece búsquedas abiertas; propios permite ver historial del dueño. |
| `src/features/proyectos/pages/CreateProjectPage.jsx` | Título/descripción del proyecto y selección del equipo: perfil nuevo o existente, seleccionados, quitar selección y Publicar. | Usa `useCreateProject`, `ProfileForm` y `SelectInput`. Guardar perfil nuevo lo persiste primero; elegir existente solo agrega su ID a la selección. Publicar envía proyecto y navega al detalle creado. |
| `src/features/proyectos/pages/ProjectDetailPage.jsx` | Proyecto, organización, estado, descripción, accesos por tarea, perfiles/skills, participaciones y resumen de avances. Como dueño agrega postulaciones y administración. | Persona usa ApplyToProfile; colectivo dueño usa ApplicationsManager/ProfileManagement; cierre requiere ConfirmDialog. Reúne piezas, no hace HTTP directamente. |
| `src/features/proyectos/pages/ProjectHistoryPage.jsx` | Página independiente de avances, nombre del proyecto/organización, historial completo y regreso al detalle. | Usa `useProjectHistory` y `ProjectProgress`; permite gestión solo al colectivo dueño y consulta a los demás. |

### Componentes

| Archivo | Qué dibuja o prepara | Botones y efectos |
| --- | --- | --- |
| `src/features/proyectos/components/ProjectCard.jsx` | Tarjeta de catálogo/portada: símbolo/color, estado de búsqueda, organización, título, descripción, skills y cantidad de perfiles abiertos. | Enlace real que cubre la tarjeta y abre el detalle. Recibe un proyecto adaptado; no carga datos ni escribe en API. |
| `src/features/proyectos/components/ProfileManagement.jsx` | Bloque del dueño: agregar/editar perfil, lista de perfiles asociados, selector de existentes y confirmaciones. | Agregar/Editar abre ProfileForm; Desasociar quita relación; Eliminar elimina el perfil compartido; Asociar utiliza el catálogo. Las operaciones se delegan al hook. |
| `src/features/proyectos/components/ProjectProgress.jsx` | Porcentaje acumulado, barra, explicación, enlaces válidos HTTP/HTTPS e historial ordenado. `preview` limita registros a tres y enlaza a historial completo. | Dueño puede Registrar, Editar o Eliminar avance mediante LogForm/ConfirmDialog. Visitante/persona solo consulta. No suma los porcentajes históricos. |
| `src/features/proyectos/components/LogForm.jsx` | Formulario de porcentaje, fecha, hitos y enlaces de sistema/repositorio, con Guardar/Cancelar. | Convierte valores en DTO de logro, valida 0–100 y llama `onSubmit`. No decide si es POST/PATCH ni hace HTTP. |

### Hooks

| Archivo | Estado y funciones que devuelve | Desde qué acción se utiliza |
| --- | --- | --- |
| `src/features/proyectos/hooks/useProjects.js` | Catálogo abierto de portada, carga/error, búsqueda `q`, filtrado normalizado y retry. | Buscador de HomePage y su botón de reintento. Consulta una vez por carga/reintento, luego filtra localmente. |
| `src/features/proyectos/hooks/useProjectCatalog.js` | Recurso de catálogo adaptado y lista filtrada según texto, compatibles y propio. | ProjectsPage; llama al service y al adapter de búsqueda, no dibuja tarjetas. |
| `src/features/proyectos/hooks/useCreateProject.js` | Skills, catálogo de perfiles, seleccionados, carga/errores y bloqueos de doble envío. Expone `addProfile`, `addExistingProfile`, `removeSelectedProfile`, `addSkill`, `createProject` y retry. | Guardar perfil, agregar existente, quitar selección y Publicar. Conserva perfiles guardados tras fallar publicación y envía sus IDs. |
| `src/features/proyectos/hooks/useProjectDetail.js` | Recurso del detalle, estado de acción y función `close`. | Abrir detalle o confirmar Finalizar proyecto. Después del cierre correcto recarga los datos. |
| `src/features/proyectos/hooks/useProjectHistory.js` | Recurso cancelable de proyecto+logros+organización. | Abrir/reintentar la página independiente de avances. No trae perfiles y habilidades que esa pantalla no necesita. |
| `src/features/proyectos/hooks/useProfileManagement.js` | Perfil en edición, valores convertidos a códigos, error de conversión, catálogo, acciones `submit`, `confirm`, `associate`. | Administración de perfiles. Evita editar con skills irresolubles y conserva ID de perfil creado si falló asociarlo, para reintentar sin duplicar. |
| `src/features/proyectos/hooks/useProjectProgress.js` | Avance/logro en edición o eliminación, lista ordenada, último logro, porcentaje actual y funciones de guardar/borrar. | Botones de ProjectProgress. El porcentaje se toma del logro más reciente o del proyecto como alternativa. |

### Servicios

| Archivo | Qué solicita y qué devuelve |
| --- | --- |
| `src/features/proyectos/services/projectService.js` | `getProjects`: GET proyectos/perfiles/habilidades y catálogo completo de colectivos; devuelve tarjetas adaptadas. `getProjectCatalog`: si se piden compatibles agrega GET `/proyectos?compatibles=true` autenticado y cruza sus IDs con las tarjetas. La búsqueda textual de UI no es un parámetro que este backend filtre. |
| `src/features/proyectos/services/createProjectService.js` | `getProjectSkills` GET habilidades; `saveNewProfile` POST perfiles; `saveNewProject` POST proyectos. Comprueba respuesta e ID confirmado. Lo llama useCreateProject; no guarda selección visual. |
| `src/features/proyectos/services/projectDetailService.js` | Compone consultas y concentra escrituras del detalle. Las funciones se detallan en la tabla siguiente porque este archivo cubre varias acciones distintas. |

Funciones de `projectDetailService.js`:

| Función | Acción / endpoint |
| --- | --- |
| `getProjectById` | GET `/proyectos` y búsqueda del ID en el array: no inventa un GET individual que la API no tiene. |
| `getProfileCatalog` | GET `/perfiles`, para crear/elegir/asociar perfiles. |
| `getProjectDetail` | Proyecto más GET `/proyectos/:id/perfiles`, `/colaboraciones`, `/logros`, GET habilidades y nombre del colectivo. Devuelve un objeto con todas esas partes. |
| `getProjectHistory` | Proyecto más logros y nombre del colectivo; evita pedir el resto del detalle. Un fallo del catálogo opcional de nombres no debe ocultar el proyecto. |
| `closeProject` | PATCH `/proyectos/:id` con `{ finalizado: true }`. No edita título o descripción. |
| `saveProfile` | Con ID: PATCH `/perfiles/:id`. Sin ID: POST `/perfiles` y PUT para asociarlo al proyecto; conserva información del perfil creado si falla la asociación. |
| `associateProfile` | PUT `/proyectos/:projectId/perfiles/:profileId`; reutiliza un perfil existente. |
| `detachProfile` | DELETE de esa relación anidada; conserva el perfil en catálogo. |
| `deleteProfile` | DELETE `/perfiles/:id`; elimina el perfil compartido, no solo la selección local. |
| `saveLog` | POST `/proyectos/:id/logros` al crear o PATCH `/proyectos/:id/logros/:logId` al editar. |
| `deleteLog` | DELETE `/proyectos/:id/logros/:logId`, luego de confirmar en UI. |

### Adaptadores y estilos

| Archivo | Transformación o presentación concreta |
| --- | --- |
| `src/features/proyectos/adapters/projectAdapter.js` | Une proyectos con organizaciones, perfiles y habilidades por ID. Devuelve título, nombres, estado, perfiles abiertos, skills relevantes y símbolo/color de tarjeta. No inventa estado de reclutamiento: usa perfiles abiertos y proyecto no finalizado. |
| `src/features/proyectos/adapters/recruitment.js` | `isProfileOpen` decide si estado es abiertas y fecha no venció; incluye todo el último día. Sin fecha, depende del estado. No garantiza cupo: eso lo valida el backend al aceptar. |
| `src/features/proyectos/adapters/projectSearch.js` | `filterOpenProjects` normaliza tildes/mayúsculas y busca título/descripción/organización/skills. En contexto propio filtra por dueño y no exige búsqueda abierta. |
| `src/features/proyectos/adapters/projectLogs.js` | `sortProjectLogs` ordena por fecha y, en empate, ID. Así historial y porcentaje actual eligen el mismo último registro. |
| `src/features/proyectos/styles/create-project.css` | Diseño del alta: columnas, bloque de perfiles elegidos, opciones nuevo/existente y ajustes responsive. No contiene las reglas de creación. |

## `src/features/perfiles/`: puestos que busca un proyecto

| Archivo | Qué contiene | Acción de UI relacionada |
| --- | --- | --- |
| `src/features/perfiles/ProfileForm.jsx` | Formulario reutilizado para crear/editar puestos: nombre, compromiso/horas, habilidades requeridas/opcionales, modalidad, estado, cierre y cupo. Valida números, skills y datos existentes antes de armar DTO. | Guardar perfil. Usa el campo backend `descripcion` para lo que la UI llama Nombre del perfil; envía códigos de habilidades. Integra alta de skill requerida u opcional y recibe `onSubmit` del consumidor. |
| `src/features/perfiles/profileEditor.js` | `profileToEditor` convierte IDs de habilidades guardadas en sus códigos para los checkboxes/DTO de edición. | Al tocar Editar búsqueda. Si falta una skill del catálogo, bloquea edición para no guardar una versión incompleta. |
| `src/features/perfiles/profiles.css` | Apariencia del formulario del puesto, grupos de habilidades y acciones. | Tanto en alta de proyecto como administración de perfiles existentes. |

## `src/features/habilidades/`: catálogo y selección de skills

| Archivo | Qué gestiona | Acción y datos |
| --- | --- | --- |
| `src/features/habilidades/SkillSelector.jsx` | JSX de selección de habilidades durante registro, estado de códigos seleccionados e integración de SkillCreator. | Marcar habilidades aporta sus códigos al formulario. Agregar una skill la incorpora a opciones y la selecciona. |
| `src/features/habilidades/SkillCreator.jsx` | Bloque desplegable Nombre/Descripción, Agregar y seleccionar/Cancelar, mensajes y foco al abrir/cerrar. | Delega creación al hook; notifica con `onCreated` y `onSelected`. También permite elegir si la nueva skill será requerida u opcional cuando se usa dentro de ProfileForm. |
| `src/features/habilidades/useCreateSkill.js` | Valida texto, detecta código ya presente en las opciones, controla busy/pending/error y cancela al desmontar. | Al tocar Agregar y seleccionar. Devuelve skill y si fue creada o reutilizada; evita POST duplicado cuando ya está en el catálogo cargado. |
| `src/features/habilidades/skillService.js` | `createSkill` hace POST `/habilidades` con título/descripción y exige ID, código y título confirmados. | El código definitivo lo devuelve backend; la UI no da por creada una skill si la respuesta no la confirma. |
| `src/features/habilidades/skills.css` | Panel del creador, controles y mensajes de selección/creación. | Su aspecto en registro y formularios de puestos. |

## `src/features/postulaciones/`: solicitar y decidir incorporaciones

| Archivo | Qué gestiona | Cómo se conecta con la tarea |
| --- | --- | --- |
| `src/features/postulaciones/components/ApplyToProfile.jsx` | JSX de postulación por perfil: carga de skills, faltantes, anonimato, envío, error y confirmación pendiente. Si ya participa muestra acceso a colaboraciones. | Botón Postularme a este perfil usa `useApplicationSubmission`; no aparece como acción de organización. Un perfil incompatible queda explicado y bloqueado. |
| `src/features/postulaciones/components/ApplicationsManager.jsx` | Lista de solicitudes de un perfil para el colectivo dueño, habilidades declaradas, estado, acciones, paginación y diálogo. | Aceptar/Rechazar prepara decisión; Confirmar llama al hook. Usa query param propio `postulacionesPage_<idPerfil>` para no mezclar páginas de perfiles diferentes. |
| `src/features/postulaciones/hooks/useApplicant.js` | Carga una vez los datos necesarios de la cuenta activa y sus colaboraciones, con retry y aislamiento por token. | El detalle comparte este resultado entre todos los perfiles para no repetir una consulta por cada botón de postulación. |
| `src/features/postulaciones/hooks/useApplicationSubmission.js` | Estado de anonimato, enviado, pending/error; calcula habilidades faltantes y pertenencia al proyecto. Impide envíos dobles, sin skills o incompatibles. | Maneja Postularme; usa habilidades reales de la cuenta, no un listado libre que el usuario pueda inventar en ese momento. |
| `src/features/postulaciones/hooks/useApplications.js` | Carga paginada privada por token/proyecto/perfil/página y expone refresh. | Lista/reintento/páginas en ApplicationsManager. Descarta datos de una combinación anterior para no cruzar solicitudes. |
| `src/features/postulaciones/hooks/useApplicationReview.js` | Decisión a confirmar, pending, error y notice; llama PATCH, refresca solicitudes y notifica al detalle. Bloquea aceptación si proyecto está finalizado. | Confirmar aceptación/rechazo. La persistencia del notice/foco tras recargar está auditada como pendiente. |
| `src/features/postulaciones/adapters/applicationEligibility.js` | `missingRequiredSkills` compara IDs de habilidades requeridas con las de la persona y devuelve títulos faltantes. | Explicación junto al botón bloqueado. Es ayuda anticipada: no reemplaza validación del backend. |
| `src/features/postulaciones/services/applicationService.js` | `getApplicant` consulta personas/skills/colaboraciones y resuelve la cuenta por ID de sesión; `buildApplicantSkills` exige códigos completos. `applyToProfile` POST anidado con códigos y `anonima`; `getApplications` GET paginado de cinco y títulos de skills; `decideApplication` PATCH anidado con `estado`. | Consultar preparación de postulación, enviar, listar y decidir. Identidad/rol no se inventan en el body: provienen del token en backend. |
| `src/features/postulaciones/styles/applications.css` | Caja de postulación, ayuda de compatibilidad, checkbox de anonimato, solicitudes/estados y acciones. | Diferencia visual entre solicitud, estado y acciones sin cambiar los permisos. |

## `src/features/colaboraciones/`: participaciones ya aceptadas

| Archivo | Qué gestiona | Acción concreta |
| --- | --- | --- |
| `src/features/colaboraciones/CollaborationsPage.jsx` | Dibuja participaciones de la sesión, proyecto/perfil/persona según rol, anonimato, errores, vacío y diálogo de baja permanente. Mantiene selección y estado de esa acción. | Persona toca Darme de baja; organización desvincula. Confirmar llama a removeCollaboration y recarga; Cancelar no modifica datos. |
| `src/features/colaboraciones/useCollaborations.js` | Carga de colaboraciones propias, loading/error, refresh y aislamiento de resultados por token. | Abrir la solapa o reintentar/recargar después de una baja. |
| `src/features/colaboraciones/collaborationService.js` | GET privado colaboraciones más catálogos de proyectos/perfiles/personas; `adaptCollaborations` une nombres sin cambiar IDs/anonimato. `removeCollaboration` DELETE `/colaboraciones/:id`. | Convertir referencias en tarjetas legibles y efectuar la baja confirmada. Una colaboración no es una postulación pendiente. |
| `src/features/colaboraciones/collaborations.css` | Tarjetas, estados, nombres y acciones de las participaciones. | Solapa Mis colaboraciones para colaboradoras; las organizaciones administran el equipo dentro del proyecto. |

## `src/features/colaboradoras/`: directorio y perfil de otra persona

| Archivo | Qué dibuja o solicita | Uso desde la web |
| --- | --- | --- |
| `src/features/colaboradoras/CollaboratorsPage.jsx` | Directorio privado con búsqueda, selector de perfil compatible, contador, tarjetas, enlaces de perfil/contacto y paginado local. | `q` filtra alias/presentación/skills localmente; `id_perfil` se envía al backend; `page` pagina. Al cambiar filtro vuelve al inicio del listado. |
| `src/features/colaboradoras/CollaboratorDetailPage.jsx` | Perfil de una persona por ID: alias, presentación, habilidades, contacto permitido o explicación de acceso limitado. | Ver perfil desde directorio/proyecto. Colectivo puede iniciar mensaje según preferencia. Muestra solo los contactos devueltos por backend; no deduce campos privados. |
| `src/features/colaboradoras/collaboratorService.js` | `getCollaborators(profileId)`: GET privado personas, opcional `id_perfil`, más skills y perfiles. `getCollaboratorAccount(id)`: personas+skills y búsqueda de la cuenta propia. | Directorio, detalle de persona y Mi perfil. La API no ofrece GET individual, por eso se localiza dentro de la colección recibida. |

Esta feature reutiliza estilos comunes de tarjetas/espacio de trabajo; no tiene un CSS propio ni un hook de feature por cada página. Actualmente sus páginas usan `useResource` para las consultas.

## `src/features/colectivos/`: nombres y datos de organizaciones

### `src/features/colectivos/collectiveService.js`

`getOrganizations` consulta `/colectivos?page=1&limit=50` y recorre las páginas restantes según `totalPages`. Devuelve el catálogo completo. Lo usan tarjetas de proyectos, detalle/historial, cuenta propia de organización y nombres de remitentes. Evita que solo aparezcan nombres de la primera página. El registro de colectivos está en registrationService, no acá.

## `src/features/mensajes/`: contacto interno

| Archivo | Qué gestiona | Acciones y límites |
| --- | --- | --- |
| `src/features/mensajes/MessagesPage.jsx` | Página exclusiva de organización: mensajes enviados y compositor. La colaboradora recibe el contenido en ReceivedMessages dentro de Avisos. Lee `page`, `q` y `destinataria`; resuelve nombres, muestra estados y formulario. | Elegir destinataria, escribir, Enviar, buscar en la página actual y paginar. Tras enviar limpia el texto. No ofrece respuesta tipo chat a la colaboradora porque no existe esa operación en API. |
| `src/features/mensajes/useMessages.js` | Carga paginada de mensajes y catálogo de interlocutores por separado; envío, error, aviso, reintento y cancelación. | Abrir/paginar y Enviar mensaje. Solo ejecuta envío si rol es colectivo; después recarga mensajes. |
| `src/features/mensajes/messageService.js` | `getMessages`: GET privado `/mensajes?page=...&limit=8`. `getCorrespondents`: personas con alias/preferencia para colectivo, organizaciones para persona. `sendMessage`: POST privado `/mensajes` con destinataria y contenido. | Elige nombres legibles sin conservar contactos privados innecesarios para el selector. Enviar puede generar un aviso automático desde backend. |
| `src/features/mensajes/messages.css` | Lista/cajas de mensajes, cabeceras, formulario de composición y estados/vacíos. | Presentación diferenciada de consulta y envío, con adaptación responsive. |

## `src/features/notificaciones/`: avisos creados por el sistema

| Archivo | Qué gestiona | Acciones y endpoints |
| --- | --- | --- |
| `src/features/notificaciones/NotificationsPage.jsx` | Avisos propios con leído/no leído, búsqueda de la página actual, errores, botón de marcar leído, paginación y enlace a Mensajes. | Usa `q`/`page` en URL. No permite redactar o crear avisos. |
| `src/features/notificaciones/useNotifications.js` | Consulta por página, pending por ID, aviso/error de acción y reintento. | Marcar leído llama al service y actualiza; si backend responde 409 por ya leído, informa y refresca en lugar de inventar un cambio. |
| `src/features/notificaciones/notificationService.js` | `getNotifications`: GET privado con limit 10. `markRead`: PATCH `/notificaciones/:id` con `{ leido: true }`. | Listar y marcar leído. No hay POST ni se envía `leido:false` porque el contrato actual no lo permite. |
| `src/features/notificaciones/notifications.css` | Tarjetas de aviso, diferencia visual de leído, acciones y estados. | Solapa Avisos para ambos roles. |

## `src/features/panel/`: Mi espacio

| Archivo | Qué gestiona | Uso concreto |
| --- | --- | --- |
| `src/features/panel/MySpacePage.jsx` | Saludo y resumen por rol: proyectos propios o compatibles, últimos avisos, accesos a listados completos y, para organización, crear/buscar personas. | Limita vista previa a tres para no alargar indefinidamente las columnas. Los enlaces llevan al detalle o catálogo con contexto propios/compatibles. |
| `src/features/panel/usePanel.js` | Carga proyectos y avisos como recursos separados, cada uno con su error; reintento y cancelación por sesión. | Abrir Mi espacio o tocar reintentar. Un fallo de un bloque no tiene por qué ocultar el otro. |
| `src/features/panel/panelService.js` | `getPanelProjects`: GET proyectos; para colaboradora pide compatibles con token y para colectivo filtra dueño. `getNotifications`: GET privado de primera página, limit 3. | Alimenta el resumen; no crea datos. Está pendiente alinear las oportunidades compatibles del panel con las búsquedas abiertas del catálogo. |

## `test/`: qué verifica cada archivo

Estos archivos se ejecutan con `npm test`. No dibujan UI de producción. Usan Node, adaptadores HTTP simulados y, para interacción, React con DOM simulado. No equivalen por sí solos a un E2E contra la base real.

| Archivo | Responsabilidad comprobada |
| --- | --- |
| `test/account.test.js` | Catálogo completo de colectivos paginados y obtención de cuenta propia sin depender de perfiles buscados. |
| `test/applications.test.js` | Skills de la cuenta correcta, DTO con códigos/anonimato, listado paginado y PATCH de decisión. |
| `test/architecture.test.js` | Límites estáticos: shared independiente, HTTP encapsulado y servicios/adaptadores sin UI. No certifica solo con regex toda la arquitectura. |
| `test/auth.test.js` | Sesión/coherencia/vencimiento, token antiguo, Bearer en privadas, 401/403 y privadas sin sesión. |
| `test/collaborations.test.js` | Nombres y referencias de colaboraciones sin cambiar anonimato y endpoint de baja sin enviar identidad/rol falsos. |
| `test/communication.test.js` | Paginado privado, selector de destinatarias, envío de mensaje y consulta/PATCH de avisos con conflicto. |
| `test/creation.test.js` | DTO de perfil, códigos, IDs de perfiles al publicar, token y confirmación de IDs devueltos. |
| `test/pagination.test.js` | Recortes sin perder/repetir elementos, páginas inválidas y lista vacía. |
| `test/project-detail.test.js` | Composición de endpoints existentes, historial reducido a lo necesario, catálogo opcional de nombres, asociación parcial, gestión/cierre y logros. |
| `test/projects.test.js` | Abiertas/vencidas, proyecto finalizado sin reclutamiento y skills de perfiles abiertos. |
| `test/skills.test.js` | POST de skill con título/descripción, código confirmado, respuesta incompleta y duplicados. |
| `test/ui-flow.test.js` | Interacción de postular/aceptar/baja/cancelación, rutas por rol, tarjeta con teclado, creación, perfil existente, nueva skill, paginado, límites del panel, selector obligatorio y avances. |

## `docs/`: qué responde cada documento

| Archivo | Qué conviene consultar ahí |
| --- | --- |
| `docs/ARQUITECTURA_FRONTEND.md` | Reglas de capas, dependencias y criterio para decidir dónde debe ir una modificación. |
| `docs/CONTRATO_BACKEND.md` | API efectiva revisada, roles, autenticación, DTOs y limitaciones; leer antes de conectar una pantalla nueva. |
| `docs/CONSIGNA_Y_PLAN_FRONTEND.md` | Correspondencia con cada caso de la consigna, faltantes de API y pruebas/entrega pendientes. Incluye que edición es requisito, aunque no imponga PATCH. |
| `docs/ENTREGAS.md` | Qué incluyó cada bloque publicado y su validación acumulada. |
| `docs/LOGIN_Y_REGISTRO.md` | Detalle funcional de acceso, registro, roles y relación con backend. |
| `docs/PLAN.md` | Continuación técnica/funcional pendiente, sin inventar endpoints. |
| `docs/REVISION_EN_4_COMMITS.md` | Separación histórica de proyectos, postulaciones, contacto y cuenta, con revisión incremental. |
| `docs/UI_Y_FLUJOS.md` | Guía previa de pantallas, diseño y recorridos. Complementar con auditorías actuales, que registran problemas aún abiertos. |
| `docs/AUDITORIA_ACCESIBILIDAD.md` | Revisión de ARIA, teclado, contraste y tamaños móviles; evidencia y límites. |
| `docs/AUDITORIA_RECORRIDOS_ACCESIBLES.md` | Wireframes semánticos por rol, pruebas de navegación y pérdidas de contexto/foco/nombres encontradas. |
| `docs/MAPA_COMPLETO_FRONTEND.md` | Este documento: responsabilidades de cada archivo y cadenas desde la UI hasta la API. |

`docs/AUDITORIA_SEGURIDAD.md` contiene la revisión de sesión, permisos, datos expuestos, enlaces, configuración y dependencias. Fue preparado por un agente en paralelo a este mapa; no incorpora endpoints ni forma parte de la ejecución de la web.

## Carpetas y archivos locales que no son código propio versionado

| Elemento | Qué es y qué no representa |
| --- | --- |
| `node_modules/` | Paquetes descargados por npm y sus miles de archivos. El comportamiento contratado de cada librería se consume desde imports; no se modifica su código para agregar funcionalidades del TP. |
| `dist/` | Resultado generado por Vite para publicar. Se regenera con build; no es la fuente a editar. |
| `.git/` | Historia, ramas y configuración interna de Git. No es una capa de la aplicación. |
| `.env` y variantes locales | Configuración de ejecución ignorada. No se reproducen sus valores privados en este mapa. La API que ve el navegador se configura mediante VITE_API_URL. |
| `AGENTS.md` | Acuerdos locales de trabajo y arquitectura para el asistente; está ignorado y no se carga en React. |
| `tmp/` | Auditorías, respaldos, capturas, copias del backend y herramientas temporales de integración. Está ignorado; no forma parte de la app ni debe importarse desde src. |

El mapa cubre los archivos propios versionados y los documentos de revisión agregados localmente. No enumera individualmente archivos de npm, Git, dist ni copias temporales del backend: no son archivos fuente del frontend a mantener.

## Recorridos completos: de un clic a la respuesta

### Ingresar

```text
LoginPage: Usuario + Contraseña → botón Ingresar
  → authService.login(credentials)
  → httpClient POST /login
  ← token, rol, ID
  → AuthProvider.startSession → sessionStore
  → SiteLayout y ProtectedRoute reaccionan a la sesión
  → destino de navegación
```

La sesión es estado del frontend; la contraseña no se guarda en localStorage. El retorno al destino original tiene un defecto auditado y pendiente: describir esta cadena no significa que ese retorno esté corregido.

### Registrar una organización y elegir ubicación

```text
RegisterChoicePage → RegisterPage(role=colectivo)
  → useRegistration → registrationService.getRegistrationCatalogs
  → GET /ubicaciones/provincias y /ubicaciones/localidades
  ← catálogos → SelectInput + filtro local de localidad
Crear cuenta → DTO con idLocalidad y dirección → POST /colectivos
  ← éxito → LoginPage con usuario precompletado
```

El proveedor geográfico nuevo se consulta desde el backend. El frontend no usa MongoDB directamente ni llama a Render para saltarse la validación. Crear un proyecto no pide ubicación; ese dato pertenece al registro de organización en el contrato actual.

### Crear un proyecto con perfil nuevo o existente

```text
CreateProjectPage → useCreateProject → catálogos de perfiles y skills
Nuevo: ProfileForm → DTO con códigos → addProfile → saveNewProfile → POST /perfiles
Existente: selector → addExistingProfile → selección local, sin POST /perfiles
Publicar: createProject → saveNewProject → POST /proyectos
  body: titulo, descripcion, perfilesRequeridos:[IDs]
  ← proyecto con ID → navegación a ProjectDetailPage
```

Un perfil nuevo queda guardado antes del proyecto. Quitar de la selección solo cambia el array local. La eliminación real del catálogo es otra acción, con endpoint y confirmación distintos.

### Postularse y elegir anonimato

```text
ProjectDetailPage → useApplicant → applicationService.getApplicant
  ← cuenta correcta + habilidades reales + colaboraciones existentes
ApplyToProfile → missingRequiredSkills → habilita o explica bloqueo
Checkbox anonimato → estado en useApplicationSubmission
Postularme → applyToProfile → POST anidado de postulaciones
  body: habilidades:[códigos], anonima:boolean
  ← éxito → confirmación Pendiente de revisión
```

La organización acepta o rechaza después. No se crea una colaboración al tocar Postularme. No hay endpoint propio para listar pendientes de la colaboradora; el estado enviado local se pierde al salir y no es un historial persistente.

### Aceptar/rechazar como organización

```text
ProjectDetailPage dueño → ApplicationsManager por perfil
  → useApplications → GET postulaciones con page/limit
Aceptar/Rechazar → requestDecision → ConfirmDialog
Confirmar → useApplicationReview.decide → decideApplication
  → PATCH /proyectos/:id/perfiles/:id/postulaciones/:id
  body: estado aceptada o rechazada
  ← resultado → aviso + recarga
```

Al aceptar, el backend controla habilidades/cupo y crea la colaboración. La persistencia del aviso y el foco durante la recarga está pendiente de mejora, como indica la auditoría.

### Buscar personas y contactar

```text
Desde perfil buscado: Buscar compatibles → /colaboradoras?id_perfil=...
CollaboratorsPage → getCollaborators → GET /colaboradoras?id_perfil=...
  + q local + page local → tarjetas
Ver perfil → CollaboratorDetailPage → datos permitidos
Contactar → /mensajes?destinataria=... → MessagesPage
Enviar → useMessages.send → messageService.sendMessage → POST /mensajes
```

El mensaje lo escribe la organización; el aviso de mensaje lo crea el sistema. Volver a los resultados con todos los filtros conservados sigue pendiente.

### Dar de baja una colaboración

```text
CollaborationsPage → useCollaborations → getMyCollaborations
Darme de baja / desvincular → ConfirmDialog con proyecto y permanencia
Cancelar → ningún DELETE
Confirmar → removeCollaboration → DELETE /colaboraciones/:id
  ← resultado → mensaje y refresh
```

### Registrar o editar un avance

```text
ProjectProgress dueño → Registrar/Editar → LogForm
Guardar → useProjectProgress.submit → saveLog
  → POST nuevo o PATCH del logro existente
  ← recarga → sortProjectLogs → último porcentaje acumulado
```

El 60 % y el 85 % son estados acumulados del proyecto a fechas distintas, no partes para sumar. Borrar utiliza deleteLog después de confirmar.

### Consultar avisos y marcar leído

```text
NotificationsPage → useNotifications → GET /notificaciones?page=...&limit=10
Marcar leído → read(id) → markRead → PATCH con leido:true
  ← éxito o 409 ya leído → aviso y actualización
```

No hay formulario de Crear notificación ni POST desde frontend. Mensajes y avisos tienen propósitos distintos.

## Qué archivo tocar según el cambio que quieras hacer

| Cambio deseado | Punto de entrada recomendado |
| --- | --- |
| Texto/estructura de una pantalla | Su archivo `pages/...Page.jsx`. |
| Misma pieza visual usada varias veces | Componente de feature o `shared/components` si no depende del negocio. |
| Estado de envío, reintento o coordinación | Hook de esa feature. |
| Endpoint, body o transformación de respuesta HTTP | Service que figura en la cadena de la acción. |
| Regla pura de filtrado, fecha o conversión | Adapter o utilidad pura correspondiente. |
| URL base o Bearer | `shared/api/httpClient.js`; la URL de entorno se configura en `.env`. |
| Sesión, expiración o salir | `sessionStore.js`, `AuthProvider.jsx` y su consumidor. |
| Accesos del menú / solapas por rol | `SiteLayout.jsx`; restricciones de ruta en App/ProtectedRoute. |
| Color, tamaño o responsive | CSS global/compartido o de feature según alcance. |
| Campos de la base o permisos reales | Contrato del backend: un cambio de JSX no crea ese endpoint ni autoriza la operación. |

## Límites actuales que no hay que confundir con archivos faltantes

La edición de organización/colaboradora usa updateMyProfile desde ff903bd. Sigue sin existir edición general/eliminación de proyectos por la API revisada. No hay chat bidireccional, recuperación de contraseña o marcado de aviso no leído. Tampoco una página propia de pendientes de colaboradora respaldada por una consulta HTTP. Los faltantes exigidos por la consigna están documentados; no se simulan con botones o cambios solo locales.


## Actualización: componentes, avisos y gestión dentro del proyecto

Este apartado actualiza los recorridos anteriores: la colaboradora ya no tiene solapa Mensajes; la organización ya no tiene solapa Mis colaboraciones. Las rutas antiguas redirigen al destino vigente. Los servicios conservan sus responsabilidades y contratos HTTP.

| Archivo | Qué contiene y cuándo se usa |
|---|---|
| `src/app/theme.js` | Tema MUI compartido: colores, tipografía, botones, tarjetas, chips, acordeones y solapas. ThemeProvider lo aplica desde App. No contiene permisos ni llamadas HTTP. |
| `src/shared/components/UiButton.jsx` | Botón MUI reutilizable; admite progreso durante una acción y conserva el nombre accesible. |
| `src/shared/components/LoadingSkeleton.jsx` | Estructura provisional de listas, tarjetas, formularios o detalle mientras se obtiene información; anuncia una carga y oculta los dibujos al lector de pantalla. Respeta movimiento reducido mediante CSS. |
| `src/shared/components/PagePagination.jsx` | Controles anterior/siguiente y estado de página reutilizables. Recibe números y callbacks; no consulta la API. |
| `src/shared/components/SearchableSelect.jsx` | Autocomplete MUI: integra búsqueda y selección en un campo. Filtra en tiempo real, permite teclado y solo entrega el ID de una opción válida. Escribir texto no crea una localidad. El registro lo usa con el catálogo recibido. |
| `src/features/mensajes/ReceivedMessages.jsx` | Dibuja mensajes completos recibidos dentro de Avisos de la colaboradora. Usa useMessages y filtros de URL; muestra organización y contenido. No implementa chat ni confirmación de lectura de mensajes. |
| `src/features/notificaciones/SystemNotices.jsx` | Dibuja novedades del sistema, búsqueda y filtro de lectura. Marcar leído llama al hook y al PATCH de notificaciones existente. Leer mensajes abre el otro panel y limpia filtros de contexto. |
| `src/features/postulaciones/services/pendingApplicationsService.js` | Consulta proyectos de la organización, perfiles vigentes y todas las páginas de postulaciones por perfil. Devuelve grupos con pendientes y enlaces; no crea notificaciones. |
| `src/features/postulaciones/components/PendingApplicationsInbox.jsx` | Panel Postulaciones dentro de Avisos de organización. Muestra pendientes por proyecto/perfil y enlace a su revisión. La carga se ejecuta al montar ese panel. |
| `src/features/proyectos/components/ProjectApplications.jsx` | Sección compacta de postulaciones recibidas, ubicada arriba de los perfiles. El query `perfil` y el ancla `solicitudes` abren la búsqueda correspondiente y llevan el foco al panel de revisión. Compone ApplicationsManager, que mantiene aceptar/rechazar. |
| `src/features/proyectos/services/projectTeamService.js` | Compone el equipo con fuentes públicas o privadas según sesión. Oculta identidad anónima a visitantes y terceros; permite al propietario consultar sus colaboraciones. Reutiliza datos de applicant para la persona autenticada. |
| `src/features/proyectos/hooks/useProjectTeam.js` | Coordina carga del equipo, selección para baja, confirmación, errores y recarga posterior. Llama al servicio existente de baja; no dibuja tarjetas. |
| `src/features/proyectos/components/ProjectTeam.jsx` | Tarjetas del equipo al comienzo del proyecto, perfil ocupado, anonimato y acciones autorizadas. La organización puede desvincular; una persona puede salir de su propia colaboración. Si un registro antiguo no trae perfil se muestra Perfil no informado. |
| `src/features/proyectos/components/ProjectProfileCard.jsx` | Tarjeta compacta por búsqueda: nombre, horas, modalidad, skills y detalles desplegables. Integra postulación o acciones de propietario: editar, desvincular y buscar compatibles. Bloquea edición/eliminación de perfiles antiguos compartidos y ofrece crear versión propia. |
| `src/features/perfiles/profileTemplate.js` | Adaptación pura que convierte un perfil existente en datos para crear una copia. Usa lista explícita de campos y excluye IDs y referencias al proyecto original. |

### Cadena de interacciones nuevas

- Localidad: escribir → SearchableSelect filtra opciones → seleccionar guarda ID → useRegistration valida y registrationService envía el registro. No se envía texto libre como ID.
- Avisos de persona: NotificationsPage monta ReceivedMessages o SystemNotices según `tipo`; cada panel carga su información al ser seleccionado.
- Pendientes de organización: PendingApplicationsInbox → pendingApplicationsService → GET de sus búsquedas y postulaciones → enlace al proyecto → ProjectApplications → ApplicationsManager → PATCH aceptar/rechazar, previa confirmación.
- Equipo: ProjectTeam → useProjectTeam → removeCollaboration → DELETE existente → recarga del proyecto y equipo.
- Perfil nuevo usando modelo: selector de modelo → profileTemplate → POST de perfil nuevo → asociación al proyecto. No se reutiliza el ID del modelo.
- Fallo de asociación tras crear perfil: el hook conserva su ID y formulario; Guardar perfil reintenta asociarlo sin repetir el POST de creación.

### Alcance y limitaciones

El backend todavía admite perfiles compartidos. Las altas de esta interfaz crean copias independientes; no se migran automáticamente los perfiles antiguos ni sus postulaciones. Tampoco existe relación estructurada entre una notificación genérica y un mensaje individual: leer un aviso no confirma la lectura del mensaje. El backend no genera avisos de postulaciones/decisiones; el panel de pendientes consulta datos reales y no simula notificaciones persistentes.


## Ajuste de skeletons por estructura

Ver MEJORA_SKELETONS.md. LoadingSkeleton ahora compone filas, campos, opciones, acciones, tarjetas de inbox y equipo; también admite contenido de una feature. ResourceFeedback recibe `loadingContent` para esos casos.

| Archivo nuevo | Responsabilidad |
|---|---|
| `src/features/proyectos/components/ProjectCatalogSkeleton.jsx` | Anticipa la grilla y cada zona de una tarjeta real del catálogo. También se usa en inicio sin contador. |
| `src/features/proyectos/components/ProjectDetailSkeleton.jsx` | Anticipa encabezado, equipo y columnas de perfiles/avance con los mismos puntos de corte responsive. |
| `src/features/colaboradoras/CollaboratorsSkeleton.jsx` | Anticipa tarjetas del directorio de personas sin inventar identidades ni contactos. |
| `src/features/colaboraciones/CollaborationsSkeleton.jsx` | Anticipa la grilla de participaciones y sus zonas de acciones. |
| `src/shared/components/ContentSkeleton.jsx` | Composición genérica de secciones de contenido en una o dos columnas para cuenta, perfil e historial. |

SkillSelector y ProfileForm admiten carga de opciones para conservar sus campos y selecciones al llegar el catálogo. Ningún skeleton hace llamadas HTTP.


## Edición de cuenta propia — 21/11/2026

- `src/features/auth/adapters/myProfileEditor.js`: funciones puras profileToForm (IDs de skills a códigos y precarga) y formToProfilePayload (lista explícita de campos; PUT completo sin credenciales ni identificadores inmutables).
- `src/features/auth/hooks/useEditMyProfile.js`: coordina borrador, catálogo geográfico, useAction para guardar, AbortController, errores por campo y respuesta exitosa.
- `src/features/auth/components/MyProfileEditor.jsx`: formulario por rol dentro de /mi-perfil; campos asociados a labels, readonly para identidad, localidad buscable y habilidades seleccionadas. Maneja foco de inicio y errores.
- `src/features/auth/styles/profile-edit.css`: layout de campos y habilidades, área táctil y adaptación a una columna en móvil.
- `myProfileService.updateMyProfile`: PUT autenticado al ID de la sesión; valida envoltorio success y entidad devuelta. No usa GET individual ni renueva tokens.
- `useMyProfile`: combina la lectura existente con la entidad completa devuelta por PUT, para actualizar sin recarga manual. MyProfilePage reinicia su estado al cambiar el token y muestra confirmación/cancelación.
