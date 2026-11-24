import { httpClient } from "../../shared/api/httpClient.js";

function readCollection({ data }) {
  if (data.status !== "success" || !Array.isArray(data.data)) {
    throw new Error("Respuesta inesperada del servidor.");
  }
  return data.data;
}

// Detalle público de un colectivo. Devuelve null si no existe (404).
export async function getOrganization(id, signal) {
  try {
    const { data } = await httpClient.get(
      `/colectivos/${encodeURIComponent(id)}`,
      { signal },
    );
    return data.data;
  } catch (error) {
    if (error.response?.status === 404) return null;
    throw error;
  }
}

export async function getOrganizations(signal) {
  const first = await httpClient.get("/colectivos", {
    signal,
    params: { page: 1, limit: 50 },
  });
  const organizations = readCollection(first);
  for (let page = 2; page <= (first.data.totalPages ?? 1); page += 1) {
    organizations.push(
      ...readCollection(
        await httpClient.get("/colectivos", {
          signal,
          params: { page, limit: 50 },
        }),
      ),
    );
  }
  return organizations;
}
