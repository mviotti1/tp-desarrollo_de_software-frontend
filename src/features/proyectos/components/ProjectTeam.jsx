import { Link } from "react-router-dom";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import { UiButton } from "../../../shared/components/UiButton.jsx";
import { ResourceFeedback } from "../../../shared/components/ResourceFeedback.jsx";
import { ConfirmDialog } from "../../../shared/components/ConfirmDialog.jsx";
import { useProjectTeam } from "../hooks/useProjectTeam.js";

export function ProjectTeam(props) {
  const { resource, action, selected, setSelected, notice, confirm } =
    useProjectTeam(props);
  return (
    <section
      className="project-team-section"
      aria-labelledby="project-team-title"
      id="equipo"
    >
      <div className="section-heading-row">
        <h2 id="project-team-title">Equipo del proyecto</h2>
        {resource.data && (
          <Chip label={`${resource.data.length} participantes`} size="small" />
        )}
      </div>
      {notice && (
        <p className="form-success" role="status">
          {notice}
        </p>
      )}
      <ResourceFeedback
        {...resource}
        skeleton="team"
        loading={
          resource.loading ||
          (props.session?.rol === "colaboradora" && props.applicant?.loading)
        }
        onRetry={resource.reload}
      />
      {resource.data && !resource.data.length && (
        <p className="muted-copy">
          Todavía no hay participantes incorporados a este proyecto.
        </p>
      )}
      <div className="project-team-grid">
        {(resource.data || []).map((member) => (
          <Card
            component="article"
            className="team-member-card"
            key={member._id}
          >
            <h3>
              {member.name}
              {member.own ? " · vos" : ""}
            </h3>
            <p>
              {props.profiles?.find(
                (profile) =>
                  String(profile._id) ===
                  String(member.id_perfil?._id || member.id_perfil),
              )?.descripcion || "Perfil no informado"}
            </p>
            <p>
              {member.anonima
                ? "Participación pública anónima"
                : "Participación pública"}
            </p>
            <div className="action-row">
              {member.personId && (
                <UiButton
                  component={Link}
                  to={`/colaboradoras/${member.personId}`}
                  aria-label={`Ver perfil de ${member.name}`}
                >
                  Ver perfil
                </UiButton>
              )}
              {member.canRemove && (
                <UiButton
                  onClick={() => setSelected(member)}
                  aria-label={`${member.own ? "Darme de baja" : "Desvincular a " + member.name} del proyecto`}
                >
                  {member.own ? "Darme de baja" : "Desvincular"}
                </UiButton>
              )}
            </div>
          </Card>
        ))}
      </div>
      <ConfirmDialog
        open={Boolean(selected)}
        title={
          selected?.own
            ? "¿Dejar de colaborar en este proyecto?"
            : "¿Desvincular esta participación?"
        }
        confirmLabel="Confirmar baja permanente"
        pending={action.pending}
        error={action.error}
        onCancel={() => setSelected(null)}
        onConfirm={confirm}
      >
        <p>{selected?.name}</p>
        <p>
          La baja es permanente. Se quitará esta participación y se liberará su
          cupo si corresponde.
        </p>
      </ConfirmDialog>
    </section>
  );
}
