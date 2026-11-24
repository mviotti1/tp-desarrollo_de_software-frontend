import { httpClient } from "../../../shared/api/httpClient.js";

// La bandeja de la organización: cuántas postulaciones pendientes tiene cada perfil de sus
// proyectos. El backend las cuenta en un solo pedido (la organización sale del token).
export async function getPendingApplications(session, signal) {
  const { data } = await httpClient.get("/postulaciones/pendientes", {
    signal,
    requiresAuth: true,
  });
  if (data.status !== "success" || !Array.isArray(data.data))
    throw new Error("El servidor devolvió una respuesta inesperada.");
  return data.data.map((item) => ({
    projectId: String(item.proyecto._id),
    projectTitle: item.proyecto.titulo,
    profileId: String(item.perfil._id),
    profileName: item.perfil.descripcion || "Perfil del proyecto",
    count: item.cantidad,
  }));
}
