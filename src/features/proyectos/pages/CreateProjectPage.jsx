import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import { FormField } from "../../../shared/components/FormField.jsx";
import { ProfileForm } from "../../perfiles/ProfileForm.jsx";
import { useCreateProject } from "../hooks/useCreateProject.js";
import "../styles/create-project.css";

export function CreateProjectPage() {
  const {
    skills,
    loading,
    catalogError,
    savedProfiles,
    profilePending,
    projectPending,
    error,
    addProfile,
    removeSelectedProfile,
    createProject,
    retry,
  } = useCreateProject();
  const [editorOpen, setEditorOpen] = useState(true);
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
  const busy = profilePending || projectPending;
  const editingNew = editorOpen;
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
                  Guardá el perfil antes de publicar el proyecto.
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
            Agregá los perfiles que necesita el proyecto. Cada perfil pertenece
            solo a este proyecto.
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
                    <span>Perfil guardado</span>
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
          {catalogError && (
            <div className="form-error" role="alert">
              <p>{catalogError}</p>
              <button className="filter" type="button" onClick={retry}>
                Volver a intentar
              </button>
            </div>
          )}
          {!catalogError &&
            (editorOpen ? (
              <ProfileForm
                loadingSkills={loading}
                key={formVersion}
                skills={skills}
                onSubmit={submitProfile}
                pending={loading || profilePending || projectPending}
                submitLabel="Guardar y agregar este perfil"
                onCancel={
                  savedProfiles.length ? () => setEditorOpen(false) : undefined
                }
              />
            ) : (
              <button
                className="filter"
                type="button"
                disabled={busy}
                onClick={() => setEditorOpen(true)}
              >
                <Plus size={16} /> Agregar otro perfil
              </button>
            ))}
          <p className="profile-save-note">
            Los perfiles se guardan antes de publicar y se conservan si salís de
            esta pantalla. Quitar uno de esta selección no lo borra.
          </p>
        </section>
      </div>
    </section>
  );
}
