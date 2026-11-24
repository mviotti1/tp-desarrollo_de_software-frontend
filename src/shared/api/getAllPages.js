import { httpClient } from "./httpClient.js";

function readPage(response) {
  if (response.data.status !== "success" || !Array.isArray(response.data.data))
    throw new Error("Respuesta inesperada del servidor.");
  return response.data.data;
}

/*
Recorre todas las páginas de un listado paginado del backend y devuelve la lista completa.
Es para las pantallas que todavía buscan o filtran en el navegador: las que solo muestran
una parte (como Mi espacio) piden directamente la página que necesitan.
*/
export async function getAllPages(
  path,
  { signal, requiresAuth, params = {}, limit = 50 } = {},
) {
  const getPage = (page) =>
    httpClient.get(path, {
      signal,
      requiresAuth,
      params: { ...params, page, limit },
    });
  const first = await getPage(1);
  const items = [...readPage(first)];
  for (let page = 2; page <= (first.data.totalPages ?? 1); page += 1)
    items.push(...readPage(await getPage(page)));
  return items;
}
