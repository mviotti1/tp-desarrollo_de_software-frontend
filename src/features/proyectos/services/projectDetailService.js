import { httpClient } from "../../../shared/api/httpClient.js";
import { getOrganization as getOrganizationById } from "../../colectivos/collectiveService.js";

export async function getProfileCatalog(signal) {
  return (await httpClient.get("/perfiles", { signal })).data.data;
}

export async function getProjectById(id, signal) {
  try {
    const { data } = await httpClient.get(
      `/proyectos/${encodeURIComponent(id)}`,
      { signal },
    );
    return data.data;
  } catch (error) {
    if (error.response?.status === 404)
      throw new Error("Este proyecto no existe o ya no está disponible.");
    throw error;
  }
}

async function getOrganization(project, signal) {
  try {
    return await getOrganizationById(
      String(project.id_colectivo?._id || project.id_colectivo),
      signal,
    );
  } catch (error) {
    if (signal?.aborted) throw error;
    // El nombre complementa el detalle; un fallo de este catálogo no oculta el proyecto.
    return null;
  }
}

export async function getProjectHistory(id, signal) {
  const project = await getProjectById(id, signal);
  const [logs, organization] = await Promise.all([
    httpClient.get(`/proyectos/${id}/logros`, { signal }),
    getOrganization(project, signal),
  ]);
  return { project, logs: logs.data.data, organization };
}

export async function getProjectDetail(id, signal) {
  const project = await getProjectById(id, signal);
  const [responses, organization] = await Promise.all([
    Promise.all(
      [
        `/proyectos/${id}/perfiles`,
        `/proyectos/${id}/colaboraciones`,
        `/proyectos/${id}/logros`,
        "/habilidades",
      ].map((path) => httpClient.get(path, { signal })),
    ),
    getOrganization(project, signal),
  ]);
  return {
    project,
    organization,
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
      "El perfil se creó, pero no pudo agregarse al proyecto. Tus datos se conservan: tocá «Guardar perfil» para reintentar la asociación sin crear otro perfil.",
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
