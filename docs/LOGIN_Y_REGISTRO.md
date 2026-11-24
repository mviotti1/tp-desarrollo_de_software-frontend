# Login, registros y espacio por rol

## Pantallas implementadas

- /ingresar: usuario/contraseña, mostrar/ocultar contraseña, error de API y envío bloqueado mientras carga.
- /registro: elección entre colaboradora y organización.
- /registro/colaboradora: perfil básico, habilidades reales por código, preferencia de contacto y credenciales. No se probó alta real porque el usuario eligió conservar los perfiles existentes.
- /registro/organizacion: datos de organización, búsqueda de localidad y credenciales. La API externa de localidades falla actualmente; se presenta error y reintento, sin enviar datos inventados.
- /mi-espacio: privado. Colectivo ve proyectos propios por id_colectivo; colaboradora ve proyectos compatibles desde su token. Ambos ven sus últimos cinco avisos.

## Sesión

AuthProvider/useAuth manejan la sesión en localStorage: se comparte entre pestañas del mismo navegador (login y logout se sincronizan con el evento storage) y se conserva al recargar o cerrar el navegador hasta que vence el token o se cierra sesión. No se guarda la contraseña. Token JWT real del backend, vencimiento, cierre de sesión, manejo de 401 privado y 403 sin desloguear. Las solicitudes canceladas/antiguas no cierran una sesión nueva. Rutas privadas sin sesión redirigen al login. Usuarios con sesión no entran a formularios de registro.

El rol e ID se obtienen de la respuesta de login. El frontend no elige el rol durante el ingreso ni manda identidad ajena en operaciones privadas. No hay refresh, recuperación de contraseña ni /me en el contrato actual.

## Backend de desarrollo en esta sesión

Se extrajo origin/develop 6aa6cac a tmp/backend (ignorado por Git), sin cambiar el checkout original. La copia corre en localhost:3001 usando el entorno local del backend. El frontend tiene .env local con VITE_API_URL=http://localhost:3001. El ejemplo versionado conserva el puerto predeterminado 3000 para otros desarrolladores.

El DNS de MongoDB en esta máquina requiere la misma configuración que ya tenía el checkout del usuario. Se aplicó al proceso con --import, sin editar el código del backend:

```powershell
# Desde tmp/backend, después de instalar con npm ci y disponer del .env local:
$env:PORT='3001'
node --import 'data:text/javascript,import dns from "node:dns";dns.setServers(["8.8.8.8","8.8.4.4"]);' src/index.js
```

El proceso anterior en 3000 no se usa para probar autenticación. No ejecutar el seed: reemplaza datos.

## Verificación realizada

- npm test: sesión de ambos roles, expiración, identidad inconsistente, Bearer solo en solicitudes privadas, 401 vs 403 y respuesta antigua frente a sesión nueva.
- npm run build.
- Navegador contra backend real: credenciales incorrectas, login correcto de colaboradora, lectura de proyectos compatibles, persistencia al recargar, redirección de registro con sesión, logout y acceso privado sin sesión.
- Se creó por pedido del usuario una cuenta de acceso para la colaboradora existente lucia-dev mediante UsuarioService, sin duplicar el perfil. Credenciales de prueba en tmp/cuenta-prueba.json, ignorado por Git. No se ejecutó seed.
- Dos agentes auditaron contrato y autenticación. Se corrigieron campos obligatorios compuestos solo por espacios y registro con sesión activa.

Pendiente de prueba real con cuenta colectiva: login/lectura privada de ese rol. El contrato y las solicitudes de ese panel fueron auditados, pero no se creó una segunda cuenta sin pedido. No se probó el alta de organización por falla del catálogo externo.

## Separación de responsabilidades

features/auth contiene context, hooks, servicios de sesión/login/registro, componentes y páginas. features/panel separa lecturas, estado y pantalla. shared/components contiene campos genéricos; shared/api contiene Axios y mensajes de error. La portada sigue usando features/proyectos para el catálogo público.

Esta entrega no incluye todavía detalle de proyecto, postulaciones, envío de mensajes, edición de perfiles ni gestión de proyectos. Son siguientes partes, sin acciones simuladas.

## Alta de habilidades desde el registro
En registro colaboradora, el selector permite agregar una habilidad con nombre y descripción a través de POST /habilidades. Se incorpora la respuesta real al catálogo y queda seleccionada. La habilidad es compartida aunque no se termine de registrar la cuenta. Se preservan los campos existentes, se validan vacíos y duplicados conocidos y se bloquea el registro durante el alta. Verificado en navegador con Desarrollo con Kotlin, sin crear ninguna colaboradora. Ocho tests y build correctos.
