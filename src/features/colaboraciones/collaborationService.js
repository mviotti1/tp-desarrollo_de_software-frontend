import { httpClient } from "../../shared/api/httpClient.js";

// Las colaboraciones ya traen proyecto, perfil y colaboradora con sus nombres.
export function adaptCollaborations(collaborations) {
  return collaborations.map((item) => ({
    ...item,
    projectTitle:
      item.proyecto?.titulo || "Proyecto sin información disponible",
    projectFinished: item.proyecto?.finalizado,
    profileDescription: item.perfil?.descripcion || null,
    collaboratorName:
      item.colaboradora?.nombreFantasia ||
      "Colaboradora sin información disponible",
  }));
}

export async function getMyCollaborations(signal) {
  const { data } = await httpClient.get("/colaboraciones", {
    signal,
    requiresAuth: true,
  });
  if (data.status !== "success" || !Array.isArray(data.data))
    throw new Error("El servidor no devolvió la información esperada.");
  return adaptCollaborations(data.data);
}

export async function removeCollaboration(id, signal) {
  const { data } = await httpClient.delete(
    `/colaboraciones/${encodeURIComponent(id)}`,
    { signal, requiresAuth: true },
  );
  return data.data;
}
