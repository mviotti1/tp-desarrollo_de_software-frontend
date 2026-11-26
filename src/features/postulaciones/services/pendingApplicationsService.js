import { getAllPages } from "../../../shared/api/getAllPages.js";

/*
La bandeja de la organización: cuántas postulaciones pendientes tiene cada perfil de sus
proyectos. Las pendientes salen de GET /colectivos/:id/postulaciones?estado=pendiente (cada una
con su proyecto y perfil) y acá se agrupan por perfil.
*/
export async function getPendingApplications(session, signal) {
  const pending = await getAllPages(
    `/colectivos/${encodeURIComponent(session.id)}/postulaciones`,
    { signal, requiresAuth: true, params: { estado: "pendiente" } },
  );
  const groups = new Map();
  for (const item of pending) {
    if (!item.proyecto || !item.perfil) continue;
    const key = `${item.proyecto._id}:${item.perfil._id}`;
    const group = groups.get(key) || {
      projectId: String(item.proyecto._id),
      projectTitle: item.proyecto.titulo,
      profileId: String(item.perfil._id),
      profileName: item.perfil.descripcion || "Perfil del proyecto",
      count: 0,
    };
    group.count += 1;
    groups.set(key, group);
  }
  return [...groups.values()];
}
