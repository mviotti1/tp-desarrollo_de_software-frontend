import { httpClient } from "../../../shared/api/httpClient.js";

export async function getRegistrationCatalogs(role, signal) {
  const paths =
    role === "colectivo"
      ? ["/ubicaciones/localidades", "/ubicaciones/provincias"]
      : ["/habilidades"];
  const responses = await Promise.all(
    paths.map((path) => httpClient.get(path, { signal })),
  );
  const catalogs = responses.map(({ data }) => {
    if (data.status !== "success" || !Array.isArray(data.data))
      throw new Error("No pudimos cargar las opciones del formulario.");
    return data.data;
  });
  return { options: catalogs[0], provinces: catalogs[1] || [] };
}

export async function register(role, payload, signal) {
  const { data } = await httpClient.post(
    role === "colectivo" ? "/colectivos" : "/colaboradoras",
    payload,
    { signal },
  );
  if (data.status !== "success") throw new Error("No pudimos crear tu cuenta.");
  return data.data;
}
