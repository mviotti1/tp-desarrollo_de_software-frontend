import { httpClient } from "../../shared/api/httpClient.js";
import { getAllPages } from "../../shared/api/getAllPages.js";

const idOf = (value) => String(value?._id || value);

export function adaptCollaborations(
  collaborations,
  projects,
  profiles,
  people,
) {
  const projectMap = new Map(projects.map((item) => [idOf(item._id), item]));
  const profileMap = new Map(profiles.map((item) => [idOf(item._id), item]));
  const peopleMap = new Map(people.map((item) => [idOf(item._id), item]));
  return collaborations.map((item) => ({
    ...item,
    projectTitle:
      projectMap.get(idOf(item.id_proyecto))?.titulo ||
      "Proyecto sin información disponible",
    projectFinished: projectMap.get(idOf(item.id_proyecto))?.finalizado,
    profileDescription:
      profileMap.get(idOf(item.id_perfil))?.descripcion || null,
    collaboratorName:
      peopleMap.get(idOf(item.id_colaboradora))?.nombreFantasia ||
      "Colaboradora sin información disponible",
  }));
}

export async function getMyCollaborations(signal) {
  const read = ({ data }) => {
    if (data.status !== "success" || !Array.isArray(data.data))
      throw new Error("El servidor no devolvió la información esperada.");
    return data.data;
  };
  const collections = await Promise.all([
    httpClient.get("/colaboraciones", { signal, requiresAuth: true }).then(read),
    // El listado de proyectos está paginado: se recorren todas las páginas para los títulos.
    getAllPages("/proyectos", { signal }),
    httpClient.get("/perfiles", { signal }).then(read),
    httpClient.get("/colaboradoras", { signal, requiresAuth: true }).then(read),
  ]);
  return adaptCollaborations(...collections);
}

export async function removeCollaboration(id, signal) {
  const { data } = await httpClient.delete(
    `/colaboraciones/${encodeURIComponent(id)}`,
    { signal, requiresAuth: true },
  );
  return data.data;
}
