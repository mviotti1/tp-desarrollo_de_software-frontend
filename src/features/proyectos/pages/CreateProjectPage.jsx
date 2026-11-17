import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton.jsx";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import { FormField } from "../../../shared/components/FormField.jsx";
import { SelectInput } from "../../../shared/components/SelectInput.jsx";
import { ProfileForm } from "../../perfiles/ProfileForm.jsx";
import { useCreateProject } from "../hooks/useCreateProject.js";
import "../styles/create-project.css";

export function CreateProjectPage() {
  const {
    skills,
    existingProfiles,
    loading,
    catalogError,
    savedProfiles,
    profilePending,
    projectPending,
    error,
    addProfile,
    addExistingProfile,
    removeSelectedProfile,
    addSkill,
    createProject,
    retry,
  } = useCreateProject();
  const [profileMode, setProfileMode] = useState("new");
  const [editorOpen, setEditorOpen] = useState(true);
  const [selectedExisting, setSelectedExisting] = useState("");
  const [skillPending, setSkillPending] = useState(false);
  const [formVersion, setFormVersion] = useState(0);
  const selectionRef = useRef(null);
  const focusSelection = useRef(false);
  useEffect(() => {
    if (focusSelection.current && savedProfiles.length) {
      selectionRef.current?.focus({ preventScroll: true });
      focusSelection.current = false;
    }
  }, [savedProfiles.length]);
  const navigate = useNavigate();
  const busy = profilePending || projectPending || skillPending;
  const editingNew = profileMode === "new" && editorOpen;
  const availableProfiles = existingProfiles.filter(
    (profile) => !savedProfiles.some((item) => item._id === profile._id),
  );
  async function submitProject(event) {
    event.preventDefault();
    if (busy || editingNew) return;
    const fields = new FormData(event.currentTarget);
    const result = await createProject({
      titulo: fields.get("titulo"),
      descripcion: fields.get("descripcion"),
    });
    if (result)
      navigate(`/proyectos/${result._id}`, {
        replace: true,
        state: { created: true },
      });
  }
  async function submitProfile(payload) {
    focusSelection.current = true;
    if (await addProfile(payload)) {
      setEditorOpen(false);
      setFormVersion((value) => value + 1);
    }
  }
  return (
    <section className="page-container wrap create-project-page">
      <Link className="text-link" to="/mi-espacio">
        ← Volver a mi espacio
      </Link>
      <h1>Una idea que necesita equipo.</h1>
      <p className="page-intro">
        Contá qué quieren construir y elegí los perfiles que pueden hacerlo
        posible.
      </p>
      <div className="create-project-grid">
        <section
          className="project-editor-card"
          aria-labelledby="new-project-title"
        >
          <h2 id="new-project-title">El proyecto</h2>
          <form
            id="new-project"
            onSubmit={submitProject}
            aria-busy={projectPending}
          >
            <fieldset disabled={busy}>
              <FormField
                label="Título del proyecto"
                name="titulo"
                required
                placeholder="Una idea clara y fácil de reconocer"
              />
              <FormField label="Descripción">
                {(props) => (
                  <textarea
                    {...props}
                    name="descripcion"
                    required
                    rows={6}
                    placeholder="¿Qué problema quieren resolver? ¿A quiénes va a ayudar?"
                  />
                )}
              </FormField>
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
              {editingNew && (
                <p className="form-note">
                  Guardá el perfil nuevo o elegí uno existente antes de
                  publicar.
                </p>
              )}
              {!savedProfiles.length && !editingNew && (
                <p className="form-note">
                  Agregá al menos un perfil de la lista para publicar el
                  proyecto.
                </p>
              )}
              <button
                className="button"
                type="submit"
                disabled={!savedProfiles.length || busy || editingNew}
                aria-busy={projectPending}
              >
                {projectPending ? "Publicando proyecto…" : "Publicar proyecto"}
              </button>
            </fieldset>
          </form>
        </section>
        <section
          className="project-editor-card"
          aria-labelledby="new-profiles-title"
        >
          <h2 id="new-profiles-title">El equipo que buscan</h2>
          <p>
            Creá un perfil propio o usá uno del catálogo como modelo. Cada
            perfil agregado tendrá su propia identidad para este proyecto.
          </p>
          {savedProfiles.length > 0 && (
            <div
              className="saved-profiles"
              ref={selectionRef}
              tabIndex={-1}
              role="region"
              aria-label="Perfiles elegidos para el proyecto"
            >
              <p role="status">
                {savedProfiles.length}{" "}
                {savedProfiles.length === 1
                  ? "perfil listo para asociar"
                  : "perfiles listos para asociar"}
              </p>
              <ul>
                {savedProfiles.map((profile) => (
                  <li key={profile._id}>
                    <strong>{profile.descripcion}</strong>
                    <span>
                      {profile.origin === "existing"
                        ? "Elegido del catálogo"
                        : "Perfil nuevo guardado"}
                    </span>
                    <button
                      type="button"
                      className="small-link remove-selection"
                      disabled={busy}
                      onClick={() => removeSelectedProfile(profile._id)}
                      aria-label={`Quitar ${profile.descripcion} de esta selección`}
                    >
                      Quitar de esta selección
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div
            className="profile-mode-switch"
            role="group"
            aria-label="Cómo agregar un perfil"
          >
            <button
              type="button"
              aria-pressed={profileMode === "new"}
              disabled={busy}
              onClick={() => setProfileMode("new")}
            >
              Crear un perfil nuevo
            </button>
            <button
              type="button"
              aria-pressed={profileMode === "existing"}
              disabled={busy}
              onClick={() => setProfileMode("existing")}
            >
              Usar un perfil como modelo
            </button>
          </div>
          {catalogError && (
            <div className="form-error" role="alert">
              <p>{catalogError}</p>
              <button className="filter" type="button" onClick={retry}>
                Volver a intentar
              </button>
            </div>
          )}
          {!catalogError && (
            <>
              <div
                hidden={profileMode !== "existing"}
                className="existing-profile-picker"
              >
                <p className="muted-copy">
                  Se creará una copia independiente para este proyecto. Los
                  cambios no modificarán el perfil usado como modelo.
                </p>
                {loading && (
                  <LoadingSkeleton
                    label="Cargando modelos de perfil…"
                    variant="field"
                  />
                )}
                <div hidden={loading}>
                  <FormField label="Modelo de perfil">
                    {(props) => (
                      <SelectInput
                        {...props}
                        value={selectedExisting}
                        onValueChange={setSelectedExisting}
                        disabled={busy || !availableProfiles.length}
                      >
                        <option value="">Elegí un modelo guardado</option>
                        {availableProfiles.map((profile) => (
                          <option key={profile._id} value={profile._id}>
                            {profile.descripcion}
                            {profile.estadoPostulaciones === "cerradas"
                              ? " · Búsqueda cerrada"
                              : ""}
                          </option>
                        ))}
                      </SelectInput>
                    )}
                  </FormField>
                </div>
                {!loading && !availableProfiles.length && (
                  <p className="form-note">
                    No quedan perfiles para agregar del catálogo. Podés crear
                    uno nuevo.
                  </p>
                )}
                <button
                  className="button button-small"
                  type="button"
                  disabled={busy || !selectedExisting}
                  onClick={async () => {
                    focusSelection.current = true;
                    if (await addExistingProfile(selectedExisting))
                      setSelectedExisting("");
                  }}
                >
                  Crear copia para el proyecto
                </button>
              </div>
              {editorOpen ? (
                <div hidden={profileMode !== "new"}>
                  <ProfileForm
                    loadingSkills={loading}
                    key={formVersion}
                    skills={skills}
                    onSubmit={submitProfile}
                    pending={loading || profilePending || projectPending}
                    onSkillCreated={addSkill}
                    onSkillBusyChange={setSkillPending}
                    submitLabel="Guardar y agregar este perfil"
                    onCancel={
                      savedProfiles.length
                        ? () => setEditorOpen(false)
                        : undefined
                    }
                  />
                </div>
              ) : (
                profileMode === "new" && (
                  <button
                    className="filter"
                    type="button"
                    disabled={busy}
                    onClick={() => setEditorOpen(true)}
                  >
                    <Plus size={16} /> Agregar otro perfil nuevo
                  </button>
                )
              )}
            </>
          )}
          <p className="profile-save-note">
            Quitar un perfil de esta selección no lo elimina del catálogo. Los
            perfiles nuevos se guardan antes de publicar y se conservan si salís
            de esta pantalla.
          </p>
        </section>
      </div>
    </section>
  );
}
