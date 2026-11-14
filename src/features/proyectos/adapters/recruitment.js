export function isProfileOpen(profile, now = new Date()) {
  if (profile.estadoPostulaciones !== "abiertas") return false;
  if (!profile.fechaFinPostulaciones) return true;
  const deadline = new Date(profile.fechaFinPostulaciones);
  if (Number.isNaN(deadline.getTime())) return false;
  // La API incluye todo el último día de búsqueda.
  deadline.setHours(23, 59, 59, 999);
  return deadline >= now;
}
