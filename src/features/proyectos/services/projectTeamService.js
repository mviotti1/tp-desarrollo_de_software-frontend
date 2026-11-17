import { httpClient } from "../../../shared/api/httpClient.js";

const idOf = (value) => String(value?._id || value);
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
  const [people, privateResponse] =
    session.rol === "colaboradora"
      ? [
          { data: { data: applicant?.people || [] } },
          { data: { data: applicant?.collaborations || [] } },
        ]
      : await Promise.all([
          httpClient.get("/colaboradoras", { requiresAuth: true, signal }),
          owner || session.rol === "colaboradora"
            ? httpClient.get("/colaboraciones", { requiresAuth: true, signal })
            : Promise.resolve(null),
        ]);
  const privateMembers = (privateResponse?.data.data || []).filter(
    (item) => idOf(item.id_proyecto) === projectId,
  );
  const names = new Map(
    people.data.data.map((person) => [idOf(person._id), person.nombreFantasia]),
  );
  const rows = owner ? privateMembers : publicMembers;
  return rows.map((item) => {
    const own =
      session.rol === "colaboradora" &&
      privateMembers.some(
        (privateItem) =>
          idOf(privateItem._id) === idOf(item._id) &&
          idOf(privateItem.id_colaboradora) === session.id,
      );
    const visibleIdentity = !item.anonima || owner || own;
    const personId = own
      ? session.id
      : visibleIdentity && item.id_colaboradora
        ? idOf(item.id_colaboradora)
        : null;
    return {
      ...item,
      personId,
      own,
      canRemove: owner || own,
      name: visibleIdentity
        ? names.get(personId) ||
          (own ? "Tu participación" : "Participante del proyecto")
        : "Participación anónima",
    };
  });
}
