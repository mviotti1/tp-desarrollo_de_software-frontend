import { httpClient } from "../../shared/api/httpClient.js";

// Una colaboradora por id. Si no existe (404) person es null. El backend decide si
// incluye los datos de contacto según quién pregunta.
export async function getCollaborator(id, signal) {
  const [person, skills] = await Promise.all([
    httpClient
      .get(`/colaboradoras/${encodeURIComponent(id)}`, {
        signal,
        requiresAuth: true,
      })
      .then(({ data }) => data.data)
      .catch((error) => {
        if (error.response?.status === 404) return null;
        throw error;
      }),
    httpClient.get("/habilidades", { signal }),
  ]);
  return { person, skills: skills.data.data };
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
