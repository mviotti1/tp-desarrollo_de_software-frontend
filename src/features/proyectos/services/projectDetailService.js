import { httpClient } from "../../../shared/api/httpClient.js";

export async function getProfileCatalog(signal) {
  return (await httpClient.get("/perfiles", { signal })).data.data;
}

export async function getProjectDetail(id, signal) {
  const { data: catalog } = await httpClient.get("/proyectos", { signal });
  const project = catalog.data.find((item) => item._id === id);
  if (!project)
    throw new Error("Este proyecto no existe o ya no está disponible.");
  const responses = await Promise.all(
    [
      `/proyectos/${id}/perfiles`,
      `/proyectos/${id}/colaboraciones`,
      `/proyectos/${id}/logros`,
      "/habilidades",
    ].map((path) => httpClient.get(path, { signal })),
  );
  return {
    project,
    profiles: responses[0].data.data,
    collaborations: responses[1].data.data,
    logs: responses[2].data.data,
    skills: responses[3].data.data,
  };
}

const privateOptions = { requiresAuth: true };
export async function closeProject(id) {
  return (
    await httpClient.patch(
      `/proyectos/${id}`,
      { finalizado: true },
      privateOptions,
    )
  ).data.data;
}
export async function saveProfile(projectId, profileId, payload) {
  if (profileId)
    return (
      await httpClient.patch(`/perfiles/${profileId}`, payload, privateOptions)
    ).data.data;
  const profile = (await httpClient.post("/perfiles", payload, privateOptions))
    .data.data;
  try {
    await httpClient.put(
      `/proyectos/${projectId}/perfiles/${profile._id}`,
      {},
      privateOptions,
    );
  } catch {
    const error = new Error(
      "El perfil se guardó en el catálogo, pero no pudimos asociarlo. Podés volver a guardar para reintentar la asociación sin duplicarlo, o cancelar y recuperarlo desde «Asociar perfil existente».",
    );
    error.createdProfile = profile;
    throw error;
  }
  return profile;
}
export async function associateProfile(projectId, profileId) {
  return httpClient.put(
    `/proyectos/${projectId}/perfiles/${profileId}`,
    {},
    privateOptions,
  );
}
export async function detachProfile(projectId, profileId) {
  return httpClient.delete(
    `/proyectos/${projectId}/perfiles/${profileId}`,
    privateOptions,
  );
}
export async function deleteProfile(profileId) {
  return httpClient.delete(`/perfiles/${profileId}`, privateOptions);
}
export async function saveLog(projectId, logId, payload) {
  const path = `/proyectos/${projectId}/logros${logId ? `/${logId}` : ""}`;
  return logId
    ? httpClient.patch(path, payload, privateOptions)
    : httpClient.post(path, payload, privateOptions);
}
export async function deleteLog(projectId, logId) {
  return httpClient.delete(
    `/proyectos/${projectId}/logros/${logId}`,
    privateOptions,
  );
}
