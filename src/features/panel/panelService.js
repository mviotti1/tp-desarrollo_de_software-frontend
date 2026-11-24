import { httpClient } from "../../shared/api/httpClient.js";

export async function getPanelProjects(session, signal) {
  if (session.rol === "colectivo") {
    const { data } = await httpClient.get(
      `/colectivos/${encodeURIComponent(session.id)}/proyectos`,
      { signal },
    );
    return data.data;
  }
  const { data } = await httpClient.get("/proyectos", {
    signal,
    requiresAuth: true,
    params: { compatibles: true },
  });
  return data.data;
}

export async function getNotifications(signal) {
  const { data } = await httpClient.get("/notificaciones", {
    signal,
    requiresAuth: true,
    params: { page: 1, limit: 3 },
  });
  return data;
}
