import { ProjectDetailSkeleton } from "../components/ProjectDetailSkeleton.jsx";
import { useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth.js";
import { useApplicant } from "../../postulaciones/hooks/useApplicant.js";
import { ResourceFeedback } from "../../../shared/components/ResourceFeedback.jsx";
import { ConfirmDialog } from "../../../shared/components/ConfirmDialog.jsx";
import { UiButton } from "../../../shared/components/UiButton.jsx";
import { useProjectDetail } from "../hooks/useProjectDetail.js";
import { ProfileManagement } from "../components/ProfileManagement.jsx";
import { ProjectProgress } from "../components/ProjectProgress.jsx";
import { ProjectTeam } from "../components/ProjectTeam.jsx";
import { ProjectApplications } from "../components/ProjectApplications.jsx";

export function ProjectDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const { session } = useAuth();
  const { resource, action, close } = useProjectDetail(id);
  const applicant = useApplicant(session, Boolean(resource.data));
  const [confirmClose, setConfirmClose] = useState(false);
  if (!resource.data)
    return (
      <section className="page-container wrap">
        <Link className="small-link" to="/proyectos">
          ← Volver a los proyectos
        </Link>
        <h1 className="sr-only">Proyecto</h1>
        <ResourceFeedback
          {...resource}
          onRetry={resource.reload}
          loadingContent={
            <ProjectDetailSkeleton
              organization={session?.rol === "colectivo"}
            />
          }
        />
      </section>
    );
  const {
    project,
    profiles,
    skills,
    collaborations,
    logs,
    organization,
    sharedProfileIds,
  } = resource.data;
  const owner =
    session?.rol === "colectivo" &&
    session.id === String(project.id_colectivo?._id || project.id_colectivo);
  return (
    <section className="page-container wrap project-detail-page">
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
            <p>
              Un proyecto de <strong>{organization.nombre}</strong>
            </p>
          )}
          <p className="detail-description">{project.descripcion}</p>
        </div>
      </div>
      <nav className="project-task-nav" aria-label="Acciones del proyecto">
        <a className="filter" href="#equipo">
          Ver equipo
        </a>
        <a className="filter" href="#perfiles-buscados">
          Ver perfiles
        </a>
        <Link className="filter" to={`/proyectos/${id}/avances`}>
          Ver avances
        </Link>
        {owner && (
          <a className="filter" href="#solicitudes">
            Revisar postulaciones
          </a>
        )}
      </nav>
      {resource.error && (
        <ResourceFeedback error={resource.error} onRetry={resource.reload} />
      )}
      <ProjectTeam
        projectId={id}
        session={session}
        owner={owner}
        publicMembers={collaborations}
        applicant={applicant}
        profiles={profiles}
        onChanged={() => {
          resource.reload();
          if (session?.rol === "colaboradora") applicant.retry();
        }}
      />
      {owner && (
        <ProjectApplications
          project={project}
          profiles={profiles}
          onChanged={resource.reload}
        />
      )}
      <div className="project-detail-columns">
        <div>
          <p className="muted-copy project-guide">
            {owner
              ? "Gestioná cada búsqueda desde su tarjeta. Aceptar una postulación incorpora a esa persona al equipo."
              : "Elegí un perfil compatible con tus habilidades. La organización revisará tu postulación antes de incorporarte al equipo."}
          </p>
          <ProfileManagement
            project={project}
            profiles={profiles}
            skills={skills}
            session={session}
            owner={owner}
            applicant={applicant}
            sharedProfileIds={sharedProfileIds}
            onChanged={resource.reload}
          />
          {owner && !project.finalizado && (
            <div className="project-close-action">
              <UiButton onClick={() => setConfirmClose(true)}>
                Finalizar proyecto
              </UiButton>
              <p className="muted-copy">
                Al finalizarlo dejará de aceptar nuevas postulaciones.
              </p>
            </div>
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
