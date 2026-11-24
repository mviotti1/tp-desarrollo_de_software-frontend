import { httpClient } from "../../../shared/api/httpClient.js";

const idOf = (value) => String(value?._id || value);

/*
Las colaboraciones ya traen el nombre de la colaboradora (colaboradora.nombreFantasia), así
que no hace falta bajar el listado de colaboradoras para traducir ids. En la vista pública una
colaboración anónima llega sin id ni nombre; el dueño del proyecto y la propia colaboradora la
ven completa desde GET /colaboraciones.
*/
export async function getProjectTeam({
  projectId,
  session,
  publicMembers,
  owner,
  applicant,
  signal,
}) {
  if (!session)
    return publicMembers.map((item) => ({
      ...item,
      name: item.anonima
        ? "Participación anónima"
        : "Participante del proyecto",
      canRemove: false,
    }));
  const allPrivate =
    session.rol === "colaboradora"
      ? applicant?.collaborations || []
      : owner
        ? (await httpClient.get("/colaboraciones", { requiresAuth: true, signal }))
            .data.data
        : [];
  const privateMembers = allPrivate.filter(
    (item) => idOf(item.id_proyecto) === projectId,
  );
  const privateById = new Map(
    privateMembers.map((item) => [idOf(item._id), item]),
  );
  const rows = owner ? privateMembers : publicMembers;
  return rows.map((item) => {
    const privateItem = privateById.get(idOf(item._id));
    const own =
      session.rol === "colaboradora" &&
      Boolean(privateItem) &&
      idOf(privateItem.id_colaboradora) === session.id;
    const visibleIdentity = !item.anonima || owner || own;
    const personId = own
      ? session.id
      : visibleIdentity && item.id_colaboradora
        ? idOf(item.id_colaboradora)
        : null;
    // La versión privada tiene el nombre aunque la colaboración sea anónima.
    const name = (privateItem || item).colaboradora?.nombreFantasia;
    return {
      ...item,
      personId,
      own,
      canRemove: owner || own,
      name: visibleIdentity
        ? name || (own ? "Tu participación" : "Participante del proyecto")
        : "Participación anónima",
    };
  });
}
