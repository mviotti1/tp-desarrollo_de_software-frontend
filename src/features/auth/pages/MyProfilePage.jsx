import { ContentSkeleton } from "../../../shared/components/ContentSkeleton.jsx";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import { useMyProfile } from "../hooks/useMyProfile.js";
import { ResourceFeedback } from "../../../shared/components/ResourceFeedback.jsx";

export function MyProfilePage() {
  const { session } = useAuth();
  const resource = useMyProfile(session);
  const person = resource.data?.person;
  return (
    <section className="page-container wrap">
      <h1>
        {session.rol === "colectivo" ? "Nuestra organización" : "Mi perfil"}
      </h1>
      <ResourceFeedback
        {...resource}
        onRetry={resource.reload}
        loadingContent={<ContentSkeleton />}
      />
      {person && (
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
              Estos son tus datos registrados. La edición de datos personales
              todavía no está disponible.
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
