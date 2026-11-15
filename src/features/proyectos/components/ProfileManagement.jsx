import { SelectInput } from "../../../shared/components/SelectInput.jsx";
import { useState } from "react";
import { ProfileForm } from "../../perfiles/components/ProfileForm.jsx";
import { ConfirmDialog } from "../../../shared/components/ConfirmDialog.jsx";
import { useProfileManagement } from "../hooks/useProfileManagement.js";

export function ProfileManagement({ projectId, profiles, skills, onChanged }) {
  const [confirmation, setConfirmation] = useState(null);
  const [selected, setSelected] = useState("");
  const {
    editing,
    setEditing,
    initialValue,
    editingError,
    action,
    catalog,
    submit,
    confirm,
    associate,
  } = useProfileManagement({ projectId, profiles, skills, onChanged });
  return (
    <div className="profile-management">
      {!editing && (
        <div className="action-row">
          <button
            className="button button-small"
            type="button"
            disabled={action.pending}
            onClick={() => setEditing({})}
          >
            Agregar perfil buscado
          </button>
        </div>
      )}
      {editing && !editingError && (
        <div>
          {editing._id && (
            <p className="form-note">
              Este perfil puede estar asociado a otros proyectos. Los cambios
              también se verán en todos los proyectos que lo utilicen.
            </p>
          )}
          <ProfileForm
            key={editing._id || "nuevo"}
            initialValue={initialValue}
            skills={skills}
            onSubmit={submit}
            pending={action.pending}
            onCancel={() => setEditing(null)}
            submitLabel={
              editing._id ? "Guardar perfil" : "Crear y asociar perfil"
            }
          />
        </div>
      )}
      {editingError && (
        <div>
          <p className="form-error" role="alert">
            {editingError}
          </p>
          <button className="filter" type="button" onClick={onChanged}>
            Volver a cargar
          </button>
          <button
            className="filter"
            type="button"
            onClick={() => setEditing(null)}
          >
            Cancelar edición
          </button>
        </div>
      )}
      {!editing && (
        <ul className="member-list">
          {profiles.map((profile) => (
            <li key={profile._id}>
              <strong>{profile.descripcion}</strong>
              <div className="action-row">
                <button
                  className="filter"
                  type="button"
                  onClick={() => setEditing(profile)}
                >
                  Editar búsqueda
                </button>
                <button
                  className="filter"
                  type="button"
                  onClick={() => setConfirmation({ type: "detach", profile })}
                >
                  Desasociar
                </button>
                <button
                  className="filter"
                  type="button"
                  onClick={() => setConfirmation({ type: "delete", profile })}
                >
                  Eliminar perfil
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <details>
        <summary>Asociar un perfil existente</summary>
        <p className="muted-copy">
          Podés reutilizar un perfil del catálogo. Sus cambios también se verán
          en los otros proyectos que lo utilicen.
        </p>
        <label className="private-heading" htmlFor="existing-profile">
          Perfil del catálogo
        </label>
        <SelectInput
          id="existing-profile"
          value={selected}
          onValueChange={setSelected}
        >
          <option value="">Elegí un perfil</option>
          {(catalog.data || [])
            .filter(
              (item) => !profiles.some((profile) => profile._id === item._id),
            )
            .map((item) => (
              <option key={item._id} value={item._id}>
                {item.descripcion}
              </option>
            ))}
        </SelectInput>
        {catalog.error && (
          <p className="form-error" role="alert">
            {catalog.error}
          </p>
        )}
        <button
          className="button button-small"
          type="button"
          disabled={!selected || action.pending}
          onClick={async () => {
            if (await associate(selected)) setSelected("");
          }}
        >
          Asociar al proyecto
        </button>
      </details>
      {action.error && (
        <p className="form-error" role="alert">
          {action.error}
        </p>
      )}
      <ConfirmDialog
        open={Boolean(confirmation)}
        title={
          confirmation?.type === "delete"
            ? "¿Eliminar este perfil?"
            : "¿Desasociar este perfil?"
        }
        pending={action.pending}
        error={action.error}
        onCancel={() => setConfirmation(null)}
        onConfirm={async () => {
          if (await confirm(confirmation)) setConfirmation(null);
        }}
      >
        <p>
          {confirmation?.type === "delete"
            ? "El perfil dejará de estar disponible, incluso en otros proyectos que lo utilicen. Esta acción no se puede deshacer desde la aplicación."
            : "El perfil se quitará de este proyecto. Seguirá existiendo en el catálogo."}
        </p>
      </ConfirmDialog>
    </div>
  );
}
