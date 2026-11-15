import { httpClient } from "../../../shared/api/httpClient.js";

function readCollection({ data }) {
  if (data.status !== "success" || !Array.isArray(data.data)) {
    throw new Error("Respuesta inesperada del servidor.");
  }
  return data.data;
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
