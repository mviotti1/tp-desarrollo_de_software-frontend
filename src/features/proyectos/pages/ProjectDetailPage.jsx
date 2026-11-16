import { useApplicant } from "../../postulaciones/hooks/useApplicant.js";
import { useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth.js";
import { ResourceFeedback } from "../../../shared/components/ResourceFeedback.jsx";
import { ConfirmDialog } from "../../../shared/components/ConfirmDialog.jsx";
import { useProjectDetail } from "../hooks/useProjectDetail.js";
import { isProfileOpen } from "../adapters/recruitment.js";
import { ProfileManagement } from "../components/ProfileManagement.jsx";
import { ProjectProgress } from "../components/ProjectProgress.jsx";
import { ApplyToProfile } from "../../postulaciones/components/ApplyToProfile.jsx";
import { ApplicationsManager } from "../../postulaciones/components/ApplicationsManager.jsx";

const commitmentLabels = {
  horas_totales: "horas en total",
  horas_semanales: "horas por semana",
  horas_mensuales: "horas por mes",
};
const modalityLabels = {
  gratuita: "Colaboración voluntaria",
  incentivada: "Con incentivo económico",
  contratacion: "Posibilidad de contratación",
};

export function ProjectDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const { session } = useAuth();
  const { resource, action, close } = useProjectDetail(id);
  const applicant = useApplicant(
    session,
    Boolean(
      resource.data &&
      !resource.data.project.finalizado &&
      resource.data.profiles.some(isProfileOpen),
    ),
  );
  const [confirmClose, setConfirmClose] = useState(false);
  if (!resource.data)
    return (
      <section className="page-container wrap">
        <Link className="small-link" to="/proyectos">
          ← Volver a los proyectos
        </Link>
        <ResourceFeedback {...resource} onRetry={resource.reload} />
      </section>
    );
  const { project, profiles, skills, collaborations, logs, organization } =
    resource.data;
  const owner =
    session?.rol === "colectivo" &&
    session.id === String(project.id_colectivo?._id || project.id_colectivo);
  const skillName = (id) =>
    skills.find((skill) => skill._id === String(id?._id || id))?.titulo ||
    "Habilidad no disponible";
  return (
    <section className="page-container wrap">
      {location.state?.created && (
        <p className="form-success" role="status">
          El proyecto ya está publicado. Desde acá podés gestionar sus perfiles,
          postulaciones y avances.
        </p>
      )}
      <Link className="small-link" to="/proyectos">
        ← Volver a los proyectos
      </Link>
      <div className="page-head">
        <div className="detail-heading">
          <h1>{project.titulo}</h1>
          <span className="role-badge">
            {project.finalizado ? "Proyecto finalizado" : "Proyecto en curso"}
          </span>
          {organization && (
            <p className="project-organization">
              Un proyecto de <strong>{organization.nombre}</strong>
            </p>
          )}
          <p className="detail-description">{project.descripcion}</p>
        </div>
      </div>
      <nav className="project-task-nav" aria-label="Acciones del proyecto">
        <a className="filter" href="#perfiles-buscados">
          Ver perfiles
        </a>
        <Link className="filter" to={`/proyectos/${id}/avances`}>
          Ver avances
        </Link>
        {owner && (
          <>
            <a className="filter" href="#solicitudes">
              Revisar postulaciones
            </a>
            <a className="filter" href="#administrar-perfiles">
              Administrar perfiles
            </a>
          </>
        )}
      </nav>
      <p className="muted-copy project-guide">
        {owner
          ? "Revisá las solicitudes recibidas o administrá los perfiles que necesita tu equipo. Aceptar una postulación incorpora a esa persona al proyecto."
          : "Elegí un perfil que coincida con tus habilidades y postulate. La organización revisará tu solicitud antes de incorporarte al equipo."}
      </p>
      <div className="content-grid">
        <div>
          <section
            className="content-section"
            id="perfiles-buscados"
            tabIndex={-1}
            aria-labelledby="profiles-title"
          >
            <h2 id="profiles-title">Perfiles buscados</h2>
            {!profiles.length && (
              <p>Este proyecto todavía no tiene perfiles asociados.</p>
            )}
            {profiles.map((profile) => {
              const open = !project.finalizado && isProfileOpen(profile);
              const members = collaborations.filter(
                (item) =>
                  String(item.id_perfil?._id || item.id_perfil) === profile._id,
              );
              return (
                <article className="profile-card" key={profile._id}>
                  <span className="profile-tag">
                    {open ? "Búsqueda abierta" : "Búsqueda cerrada"}
                  </span>
                  <h3>{profile.descripcion}</h3>
                  <p className="profile-meta">
                    {profile.tipoCompromiso?.horas}{" "}
                    {commitmentLabels[profile.tipoCompromiso?.tipo] || ""}
                    <br />
                    {modalityLabels[profile.modalidadColaboracion] ||
                      profile.modalidadColaboracion}
                  </p>
                  <p className="profile-meta">
                    <strong>Habilidades necesarias</strong>
                  </p>
                  <div className="skill-list">
                    {profile.habilidadesRequeridas.map((id) => (
                      <span key={String(id)}>{skillName(id)}</span>
                    ))}
                  </div>
                  {profile.habilidadesOpcionales?.length > 0 && (
                    <>
                      <p className="profile-meta">
                        <strong>También suma</strong>
                      </p>
                      <div className="skill-list">
                        {profile.habilidadesOpcionales.map((id) => (
                          <span key={String(id)}>{skillName(id)}</span>
                        ))}
                      </div>
                    </>
                  )}
                  {profile.fechaFinPostulaciones && (
                    <p className="muted-copy">
                      Fecha de cierre:{" "}
                      {new Date(
                        profile.fechaFinPostulaciones,
                      ).toLocaleDateString("es-AR")}
                    </p>
                  )}
                  {profile.cantidadColaboradoras != null && (
                    <p className="muted-copy">
                      Límite del perfil: {profile.cantidadColaboradoras}{" "}
                      participantes. La disponibilidad se verifica al aceptar
                      cada solicitud.
                    </p>
                  )}
                  {members.length > 0 && (
                    <details>
                      <summary>
                        {members.length}{" "}
                        {members.length === 1
                          ? "participación registrada"
                          : "participaciones registradas"}
                      </summary>
                      <ul className="member-list">
                        {members.map((member) => (
                          <li key={member._id}>
                            {member.anonima || !member.id_colaboradora
                              ? "Participación anónima"
                              : "Participación pública"}
                            {!member.anonima &&
                              member.id_colaboradora &&
                              session && (
                                <Link
                                  className="small-link"
                                  to={`/colaboradoras/${member.id_colaboradora}`}
                                >
                                  {" "}
                                  · Ver perfil
                                </Link>
                              )}
                          </li>
                        ))}
                      </ul>
                    </details>
                  )}
                  {open && session?.rol === "colaboradora" && (
                    <ApplyToProfile
                      key={`${profile._id}:${session.token}`}
                      projectId={id}
                      profile={profile}
                      skillCatalog={skills}
                      applicant={applicant}
                      onApplied={() => {}}
                    />
                  )}
                  {open && !session && (
                    <Link
                      className="button button-small"
                      to="/ingresar"
                      state={{ from: `/proyectos/${id}` }}
                    >
                      Ingresá para postularte
                    </Link>
                  )}
                  {owner && (
                    <>
                      <div className="action-row">
                        <Link
                          className="small-link"
                          to={`/colaboradoras?id_perfil=${profile._id}`}
                        >
                          Buscar colaboradoras compatibles ↗
                        </Link>
                      </div>
                    </>
                  )}
                </article>
              );
            })}
          </section>
          {owner && (
            <section
              className="content-section"
              id="solicitudes"
              tabIndex={-1}
              aria-labelledby="applications-title"
            >
              <h2 id="applications-title">Postulaciones recibidas</h2>
              <p className="muted-copy">
                Las solicitudes se agrupan por el perfil buscado. Revisá sus
                habilidades y elegí aceptar o rechazar.
              </p>
              {!profiles.length && (
                <p>Agregá un perfil buscado para recibir postulaciones.</p>
              )}
              {profiles.map((profile) => (
                <ApplicationsManager
                  key={`${profile._id}:${session.token}`}
                  projectId={id}
                  profileId={profile._id}
                  profileName={profile.descripcion}
                  projectFinished={project.finalizado}
                  onChanged={resource.reload}
                />
              ))}
            </section>
          )}
          {owner && (
            <section
              className="content-section"
              id="administrar-perfiles"
              tabIndex={-1}
              aria-labelledby="manage-profiles-title"
            >
              <h2 id="manage-profiles-title">Administrar perfiles buscados</h2>
              <ProfileManagement
                projectId={id}
                profiles={profiles}
                skills={skills}
                onChanged={resource.reload}
              />
              {!project.finalizado && (
                <div className="project-close-action">
                  <p className="muted-copy">
                    Cuando el trabajo esté terminado, podés finalizar el
                    proyecto. Dejará de aceptar nuevas postulaciones.
                  </p>
                  <button
                    className="filter"
                    type="button"
                    onClick={() => setConfirmClose(true)}
                  >
                    Finalizar proyecto
                  </button>
                </div>
              )}
            </section>
          )}
        </div>
        <aside>
          <ProjectProgress
            preview
            project={project}
            logs={logs}
            owner={owner}
            onChanged={resource.reload}
          />
        </aside>
      </div>
      {action.error && (
        <p className="form-error" role="alert">
          {action.error}
        </p>
      )}
      <ConfirmDialog
        open={confirmClose}
        title="¿Finalizar el proyecto?"
        confirmLabel="Finalizar proyecto"
        pending={action.pending}
        error={action.error}
        onCancel={() => setConfirmClose(false)}
        onConfirm={async () => {
          if (await close()) setConfirmClose(false);
        }}
      >
        <p>
          Ya no se podrán enviar ni aceptar nuevas postulaciones. El proyecto
          quedará como historial y no podrá reabrirse desde la aplicación.
        </p>
      </ConfirmDialog>
    </section>
  );
}
