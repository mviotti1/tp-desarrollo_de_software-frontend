import { getOrganizations } from "../../colectivos/collectiveService.js";
import { getCollaboratorAccount } from "../../colaboradoras/collaboratorService.js";
import { httpClient } from "../../../shared/api/httpClient.js";

export async function getMyProfile(session, signal) {
  if (session.rol === "colectivo") {
    return {
      person: (await getOrganizations(signal)).find(
        (item) => String(item._id) === session.id,
      ),
      skills: [],
    };
  }
  return getCollaboratorAccount(session.id, signal);
}

export async function updateMyProfile(session, payload, signal) {
  const path = { colectivo: "/colectivos", colaboradora: "/colaboradoras" }[
    session.rol
  ];
  if (!path) throw new Error("Tipo de cuenta no reconocido.");
  const { data } = await httpClient.put(
    `${path}/${encodeURIComponent(session.id)}`,
    payload,
    { requiresAuth: true, signal },
  );
  if (
    data.status !== "success" ||
    !data.data ||
    String(data.data._id) !== session.id
  )
    throw new Error(
      "No pudimos confirmar los cambios. Volvé a cargar tu perfil antes de reintentar.",
    );
  return data.data;
}
