import { httpClient } from "../../shared/api/httpClient.js";

// El panel muestra los primeros 3 proyectos y cuántos hay en total.
export const PANEL_PROJECTS = 3;

export async function getPanelProjects(session, signal) {
  if (session.rol === "colectivo") {
    // Paginado: alcanza con la primera página y el total que informa el backend.
    const { data } = await httpClient.get(
      `/colectivos/${encodeURIComponent(session.id)}/proyectos`,
      { signal, params: { page: 1, limit: PANEL_PROJECTS } },
    );
    return { data: data.data, total: data.total ?? data.data.length };
  }
  const { data } = await httpClient.get("/proyectos", {
    signal,
    requiresAuth: true,
    params: { compatibles: true, page: 1, limit: PANEL_PROJECTS },
  });
  return { data: data.data, total: data.total ?? data.data.length };
}

export async function getNotifications(signal) {
  const { data } = await httpClient.get("/notificaciones", {
    signal,
    requiresAuth: true,
    params: { page: 1, limit: 3 },
  });
  return data;
}
