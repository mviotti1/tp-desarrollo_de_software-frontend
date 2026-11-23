import { ContentSkeleton } from "../../../shared/components/ContentSkeleton.jsx";
import { Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../hooks/useAuth.js";
import { useMyProfile } from "../hooks/useMyProfile.js";
import { ResourceFeedback } from "../../../shared/components/ResourceFeedback.jsx";
import { UiButton } from "../../../shared/components/UiButton.jsx";
import { MyProfileEditor } from "../components/MyProfileEditor.jsx";
import "../styles/profile-edit.css";

export function MyProfilePage() {
  const { session } = useAuth();
  return <MyProfileContent key={session.token} session={session} />;
}

function MyProfileContent({ session }) {
  const resource = useMyProfile(session);
  const person = resource.data?.person;
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState("");
  const editButton = useRef(null);
  const noticeRef = useRef(null);
  const returnFocus = useRef(false);
  useEffect(() => {
    if (!editing && notice) noticeRef.current?.focus();
    else if (!editing && returnFocus.current) {
      editButton.current?.focus();
      returnFocus.current = false;
    }
  }, [editing, notice]);
  return (
    <section className="page-container wrap">
      <div className="page-head">
        <h1>
          {session.rol === "colectivo" ? "Nuestra organización" : "Mi perfil"}
        </h1>
        {person && !editing && (
          <UiButton
            ref={editButton}
            onClick={() => {
              setNotice("");
              setEditing(true);
            }}
          >
            {session.rol === "colectivo"
              ? "Editar organización"
              : "Editar mi perfil"}
          </UiButton>
        )}
      </div>
      {notice && (
        <p
          className="form-success profile-save-notice"
          role="status"
          tabIndex={-1}
          ref={noticeRef}
        >
          {notice}
        </p>
      )}
      <ResourceFeedback
        {...resource}
        onRetry={resource.reload}
        loadingContent={<ContentSkeleton />}
      />
      {person && editing && (
        <MyProfileEditor
          session={session}
          account={resource.data}
          onSaved={(saved) => {
            resource.replaceProfile(saved);
            setEditing(false);
            setNotice("Guardamos los cambios de tu perfil.");
          }}
          onCancel={() => {
            returnFocus.current = true;
            setEditing(false);
          }}
          onReload={() => {
            setEditing(false);
            resource.reload();
          }}
        />
      )}
      {person && !editing && (
        <div className="content-grid">
          <section className="content-section">
            <h2>{person.nombreFantasia || person.nombre}</h2>
            <p className="detail-description">
              {person.presentacion ||
                person.descripcion ||
                "Todavía no hay una presentación."}
            </p>
            {person.tipo && <p className="profile-meta">Tipo: {person.tipo}</p>}
            {person.cuentaGit && (
              <p className="profile-meta">Cuenta Git: {person.cuentaGit}</p>
            )}
            {person.apellido && (
              <p className="profile-meta">
                Nombre y apellido: {person.nombre} {person.apellido}
              </p>
            )}
            {person.pronombres?.length > 0 && (
              <p className="profile-meta">
                Pronombres: {person.pronombres.join(", ")}
              </p>
            )}
            {person.ubicacion && (
              <p className="profile-meta">
                Dirección: {person.ubicacion.direccion}
                <br />
                Localidad registrada: {person.ubicacion.idLocalidad}
              </p>
            )}
            <div className="skill-list">
              {person.habilidades?.map((id) => (
                <span key={String(id)}>
                  {resource.data.skills.find(
                    (item) => item._id === String(id?._id || id),
                  )?.titulo || "Habilidad no disponible"}
                </span>
              ))}
            </div>
            {session.rol === "colaboradora" && (
              <p className="muted-copy">
                {person.aceptaNotificaciones
                  ? "Elegiste recibir mensajes y avisos de proyectos compatibles."
                  : "Elegiste no recibir mensajes y avisos de proyectos compatibles."}
              </p>
            )}
          </section>
          <section className="content-section">
            <h2>Tu cuenta</h2>
            <p className="profile-meta">
              Usuario: {session.username}
              <br />
              Tipo de cuenta:{" "}
              {session.rol === "colectivo" ? "Organización" : "Colaboradora"}
            </p>
            <p className="form-note">
              Podés editar tus datos desde el botón de esta página. El usuario y
              la contraseña de acceso no se modifican aquí.
            </p>
            <Link className="small-link" to="/mi-espacio">
              Volver a mi espacio ↗
            </Link>
          </section>
          {session.rol === "colectivo" && (
            <section
              className="content-section organization-projects-card"
              aria-labelledby="organization-projects-title"
            >
              <div>
                <h2 id="organization-projects-title">
                  Los proyectos de nuestra organización
                </h2>
                <p>
                  Consultá los proyectos que impulsan, sus perfiles, equipo y
                  avances.
                </p>
              </div>
              <Link
                className="button button-small"
                to="/proyectos?propios=true"
              >
                Ver proyectos ↗
              </Link>
            </section>
          )}
        </div>
      )}
      {!resource.loading && !resource.error && !person && (
        <p className="empty-state">
          No encontramos los datos asociados a tu cuenta. Volvé a ingresar o
          probá de nuevo.
        </p>
      )}
    </section>
  );
}
