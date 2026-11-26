import { ContentSkeleton } from "../../../shared/components/ContentSkeleton.jsx";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth.js";
import { useProjectHistory } from "../hooks/useProjectHistory.js";
import { ProjectProgress } from "../components/ProjectProgress.jsx";
import { ResourceFeedback } from "../../../shared/components/ResourceFeedback.jsx";

export function ProjectHistoryPage() {
  const { id } = useParams();
  const { session } = useAuth();
  const resource = useProjectHistory(id);
  const { project, logs, organization } = resource.data || {};
  const owner =
    session?.rol === "colectivo" &&
    session.id === String(project?.id_colectivo?._id || project?.id_colectivo);
  return (
    <section className="page-container wrap project-history-page">
      <Link className="small-link" to={`/proyectos/${id}`}>
        ← Volver al proyecto
      </Link>
      <ResourceFeedback
        {...resource}
        onRetry={resource.reload}
        loadingContent={<ContentSkeleton heading sections={1} />}
      />
      {project && (
        <>
          <h1>Avances de {project.titulo}</h1>
          {organization && (
            <p className="page-intro">Un proyecto de {organization.nombre}.</p>
          )}
          <ProjectProgress
            project={project}
            logs={logs}
            owner={owner}
            onChanged={resource.reload}
          />
        </>
      )}
    </section>
  );
}
