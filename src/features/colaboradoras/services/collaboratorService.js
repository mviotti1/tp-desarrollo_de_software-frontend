import { httpClient } from "../../../shared/api/httpClient.js";

export async function getCollaboratorAccount(id, signal) {
  const [people, skills] = await Promise.all([
    httpClient.get("/colaboradoras", { signal, requiresAuth: true }),
    httpClient.get("/habilidades", { signal }),
  ]);
  return {
    person: people.data.data.find((item) => String(item._id) === id),
    skills: skills.data.data,
  };
}

export async function getCollaborators(profileId, signal) {
  const responses = await Promise.all([
    httpClient.get("/colaboradoras", {
      signal,
      requiresAuth: true,
      params: profileId ? { id_perfil: profileId } : undefined,
    }),
    httpClient.get("/habilidades", { signal }),
    httpClient.get("/perfiles", { signal }),
  ]);
  return {
    collaborators: responses[0].data.data,
    skills: responses[1].data.data,
    profiles: responses[2].data.data,
  };
}
