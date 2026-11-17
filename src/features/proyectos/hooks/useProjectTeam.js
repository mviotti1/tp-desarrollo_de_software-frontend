import { useState } from "react";
import { useResource } from "../../../shared/hooks/useResource.js";
import { useAction } from "../../../shared/hooks/useAction.js";
import { removeCollaboration } from "../../colaboraciones/collaborationService.js";
import { getProjectTeam } from "../services/projectTeamService.js";

export function useProjectTeam({
  projectId,
  session,
  publicMembers,
  owner,
  applicant,
  onChanged,
}) {
  const resource = useResource(
    (signal) =>
      getProjectTeam({
        projectId,
        session,
        publicMembers,
        owner,
        applicant,
        signal,
      }),
    [
      projectId,
      session?.token,
      publicMembers,
      owner,
      applicant?.people,
      applicant?.collaborations,
    ],
  );
  const action = useAction();
  const [selected, setSelected] = useState(null);
  const [notice, setNotice] = useState("");
  async function confirm() {
    if (!selected) return;
    if (await action.run(() => removeCollaboration(selected._id))) {
      setSelected(null);
      setNotice("La participación se dio de baja del proyecto.");
      resource.reload();
      onChanged();
    }
  }
  return { resource, action, selected, setSelected, notice, confirm };
}
