/*
Si el perfil recibe postulaciones lo decide el backend (busquedaAbierta, con la misma regla
que valida la postulación). El frontend no recalcula estado ni fecha de cierre, así la
pantalla y el servidor no pueden decir cosas distintas.
*/
export function isProfileOpen(profile) {
  return profile?.busquedaAbierta === true;
}
