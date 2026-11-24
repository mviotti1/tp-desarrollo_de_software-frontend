import { httpClient } from "../../shared/api/httpClient.js";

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
