import { httpClient } from "../../../shared/api/httpClient.js";
import { adaptProjects } from "../adapters/projectAdapter.js";

function readCollection({ data }) {
  if (data.status !== "success" || !Array.isArray(data.data)) {
    throw new Error("Respuesta inesperada del servidor.");
  }
  return data.data;
}

async function getOrganizations(signal) {
  const first = await httpClient.get("/colectivos", {
    signal,
    params: { page: 1, limit: 50 },
  });
  const organizations = readCollection(first);
  // El backend anterior no pagina; develop devuelve totalPages junto a data.
  const totalPages = first.data.totalPages ?? 1;
  for (let page = 2; page <= totalPages; page += 1) {
    const response = await httpClient.get("/colectivos", {
      signal,
      params: { page, limit: 50 },
    });
    organizations.push(...readCollection(response));
  }
  return organizations;
}

export async function getProjects(signal) {
  const responses = await Promise.all(
    ["/proyectos", "/perfiles", "/habilidades"].map((path) =>
      httpClient.get(path, { signal }),
    ),
  );
  const [projects, profiles, skills] = responses.map(readCollection);
  const organizations = await getOrganizations(signal);
  return adaptProjects(projects, organizations, profiles, skills);
}
