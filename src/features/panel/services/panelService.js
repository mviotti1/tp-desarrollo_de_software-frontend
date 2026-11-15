import { httpClient } from "../../../shared/api/httpClient.js";

export async function getPanelProjects(session, signal) {
  const { data } = await httpClient.get("/proyectos", {
    signal,
    requiresAuth: session.rol === "colaboradora",
    params: session.rol === "colaboradora" ? { compatibles: true } : undefined,
  });
  return session.rol === "colectivo"
    ? data.data.filter(
        (project) =>
          String(project.id_colectivo?._id || project.id_colectivo) ===
          session.id,
      )
    : data.data;
}

export async function getNotifications(signal) {
  const { data } = await httpClient.get("/notificaciones", {
    signal,
    requiresAuth: true,
    params: { page: 1, limit: 3 },
  });
  return data;
}
