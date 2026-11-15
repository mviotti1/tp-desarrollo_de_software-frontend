import { httpClient } from "../../../shared/api/httpClient.js";

export async function getNotifications(page, signal) {
  const { data } = await httpClient.get("/notificaciones", {
    requiresAuth: true,
    signal,
    params: { page, limit: 10 },
  });
  if (data.status !== "success" || !Array.isArray(data.data))
    throw new Error("No pudimos leer los avisos del servidor.");
  return data;
}

export async function markRead(id, signal) {
  const { data } = await httpClient.patch(
    `/notificaciones/${encodeURIComponent(id)}`,
    { leido: true },
    { requiresAuth: true, signal },
  );
  if (data.status !== "success")
    throw new Error("No pudimos marcar el aviso como leído.");
  return data.data;
}
