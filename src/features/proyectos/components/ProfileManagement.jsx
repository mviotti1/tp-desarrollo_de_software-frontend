import { useState } from "react";
import { ProfileForm } from "../../perfiles/ProfileForm.jsx";
import { ConfirmDialog } from "../../../shared/components/ConfirmDialog.jsx";
import { UiButton } from "../../../shared/components/UiButton.jsx";
import { useProfileManagement } from "../hooks/useProfileManagement.js";
import { ProjectProfileCard } from "./ProjectProfileCard.jsx";

export function ProfileManagement({
  project,
  profiles,
  skills,
  session,
  owner,
  applicant,
  onChanged,
  sharedProfileIds = [],
}) {
  const [confirmation, setConfirmation] = useState(null);
  const {
    editing,
    setEditing,
    initialValue,
    editingError,
    action,
    submit,
    confirm,
  } = useProfileManagement({
    projectId: project._id,
    profiles,
    skills,
    onChanged,
    sharedProfileIds,
  });
  const editor = editing && (
    <div className="profile-inline-editor">
      {editingError ? (
        <>
          <p className="form-error" role="alert">
            {editingError}
          </p>
          <UiButton onClick={() => setEditing(null)}>Cancelar edición</UiButton>
        </>
      ) : (
        <ProfileForm
          key={editing._id || editing.source?._id || "nuevo"}
          initialValue={initialValue}
          skills={skills}
          onSubmit={submit}
          pending={action.pending}
          onCancel={() => setEditing(null)}
          submitLabel={
            editing._id ? "Guardar perfil" : "Crear y agregar perfil"
          }
        />
      )}
    </div>
  );
  return (
    <section
      className="project-profiles-section"
      id="perfiles-buscados"
      tabIndex={-1}
      aria-labelledby="profiles-title"
    >
      <div className="section-heading-row">
        <h2 id="profiles-title">Perfiles buscados</h2>
        {owner && !editing && (
          <UiButton variant="contained" onClick={() => setEditing({})}>
            Agregar perfil buscado
          </UiButton>
        )}
      </div>
      {!profiles.length && (
        <p>Este proyecto todavía no tiene perfiles asociados.</p>
      )}
      {editing &&
        (!editing._id ||
          !profiles.some((profile) => profile._id === editing._id)) &&
        editor}
      <div className="project-profiles-grid">
        {profiles.map((profile) => (
          <ProjectProfileCard
            key={profile._id}
            profile={profile}
            project={project}
            session={session}
            skills={skills}
            owner={owner}
            applicant={applicant}
            pending={action.pending}
            shared={sharedProfileIds.includes(String(profile._id))}
            onEdit={() => setEditing(profile)}
            onCopy={() => setEditing({ source: profile })}
            onDetach={() => setConfirmation({ type: "detach", profile })}
            onDelete={() => setConfirmation({ type: "delete", profile })}
          >
            {editing?._id === profile._id && editor}
          </ProjectProfileCard>
        ))}
      </div>
      {action.error && !editing && (
        <p className="form-error" role="alert">
          {action.error}
        </p>
      )}
      <ConfirmDialog
        open={Boolean(confirmation)}
        title={
          confirmation?.type === "delete"
            ? "¿Eliminar este perfil?"
            : "¿Desvincular este perfil?"
        }
        pending={action.pending}
        error={action.error}
        onCancel={() => setConfirmation(null)}
        onConfirm={async () => {
          if (await confirm(confirmation)) setConfirmation(null);
        }}
      >
        <p>{confirmation?.profile.descripcion}</p>
        <p>
          {confirmation?.type === "delete"
            ? "El perfil dejará de estar disponible. Esta acción no se puede deshacer desde la aplicación."
            : "Se quitará este perfil del proyecto. No se borrarán perfiles de otros proyectos."}
        </p>
      </ConfirmDialog>
    </section>
  );
}
