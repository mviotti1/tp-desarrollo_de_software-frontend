import { useState } from "react";
import { useAction } from "../../../shared/hooks/useAction.js";
import { profileToEditor } from "../../perfiles/profileEditor.js";
import { profileTemplate } from "../../perfiles/profileTemplate.js";
import {
  associateProfile,
  deleteProfile,
  detachProfile,
  saveProfile,
} from "../services/projectDetailService.js";

export function useProfileManagement({
  projectId,
  profiles,
  skills,
  onChanged,
  sharedProfileIds = [],
}) {
  const [editing, setEditing] = useState(null);
  const action = useAction();
  let initialValue;
  let editingError = "";
  if (editing?.source) {
    try {
      initialValue = profileTemplate(editing.source, skills);
    } catch (error) {
      editingError = error.message;
    }
  }
  if (editing?._id) {
    try {
      if (sharedProfileIds.includes(String(editing._id)))
        throw new Error(
          "Este perfil antiguo está compartido con otros proyectos. Su edición necesita separar esos registros en el backend para no alterar los otros proyectos.",
        );
      initialValue = profileToEditor(editing, skills);
    } catch (error) {
      editingError = error.message;
    }
  }

  async function submit(payload) {
    if (
      await action.run(async () => {
        // Validar también en el límite de escritura, no solo al mostrar el formulario.
        if (editingError) throw new Error(editingError);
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
    if (
      confirmation.type === "delete" &&
      sharedProfileIds.includes(String(confirmation.profile._id))
    )
      return false;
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
    submit,
    confirm,
    associate,
  };
}
