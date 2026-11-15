import { useState } from "react";
import { useAction } from "../../../shared/hooks/useAction.js";
import { useResource } from "../../../shared/hooks/useResource.js";
import { profileToEditor } from "../../perfiles/adapters/profileEditor.js";
import {
  associateProfile,
  deleteProfile,
  detachProfile,
  getProfileCatalog,
  saveProfile,
} from "../services/projectDetailService.js";

export function useProfileManagement({
  projectId,
  profiles,
  skills,
  onChanged,
}) {
  const [editing, setEditing] = useState(null);
  const action = useAction();
  const catalog = useResource(getProfileCatalog, [profiles]);
  let initialValue;
  let editingError = "";
  if (editing?._id) {
    try {
      initialValue = profileToEditor(editing, skills);
    } catch (error) {
      editingError = error.message;
    }
  }

  async function submit(payload) {
    if (
      await action.run(async () => {
        // Validar también en el límite de escritura, no solo al mostrar el formulario.
        if (editing?._id) profileToEditor(editing, skills);
        try {
          await saveProfile(projectId, editing?._id, payload);
          if (editing?.unassociated)
            await associateProfile(projectId, editing._id);
        } catch (error) {
          if (error.createdProfile)
            setEditing({ ...error.createdProfile, unassociated: true });
          throw error;
        }
      })
    ) {
      setEditing(null);
      onChanged();
    }
  }
  async function confirm(confirmation) {
    const success = await action.run(() =>
      confirmation.type === "delete"
        ? deleteProfile(confirmation.profile._id)
        : detachProfile(projectId, confirmation.profile._id),
    );
    if (success) onChanged();
    return success;
  }
  async function associate(profileId) {
    const success = await action.run(() =>
      associateProfile(projectId, profileId),
    );
    if (success) onChanged();
    return success;
  }
  return {
    editing,
    setEditing,
    initialValue,
    editingError,
    action,
    catalog,
    submit,
    confirm,
    associate,
  };
}
