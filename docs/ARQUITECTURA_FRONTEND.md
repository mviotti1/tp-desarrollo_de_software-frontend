# Arquitectura del frontend

La aplicación mantiene React con JavaScript, Vite y Axios.

- app compone rutas y navegación.
- Las features separan componentes, hooks, servicios y adaptadores.
- shared contiene infraestructura y UI reutilizable; no depende de features.
- La sesión reside en shared/session y HTTP en shared/api.
- Los servicios conocen los endpoints y DTO; los adaptadores son funciones puras.
- Los hooks coordinan operaciones y los componentes presentan los datos.
- El backend es la autoridad de permisos, propiedad y estados.

La prueba de arquitectura controla las dependencias entre estas partes.
Los componentes compartidos incluyen selectores, confirmaciones y paginación.
