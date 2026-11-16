import { getOrganizations } from "../../colectivos/collectiveService.js";
import { getCollaboratorAccount } from "../../colaboradoras/collaboratorService.js";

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
