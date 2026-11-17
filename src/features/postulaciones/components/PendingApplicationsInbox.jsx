import { Link, useSearchParams } from "react-router-dom";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import { useResource } from "../../../shared/hooks/useResource.js";
import { FormField } from "../../../shared/components/FormField.jsx";
import { ResourceFeedback } from "../../../shared/components/ResourceFeedback.jsx";
import { UiButton } from "../../../shared/components/UiButton.jsx";
import { getPendingApplications } from "../services/pendingApplicationsService.js";

export function PendingApplicationsInbox({ session }) {
  const resource = useResource(
    (signal) => getPendingApplications(session, signal),
    [session.token],
  );
  const [params, setParams] = useSearchParams();
  const search = params.get("q") || "";
  const groups = (resource.data || []).filter((group) =>
    `${group.projectTitle} ${group.profileName}`
      .toLocaleLowerCase("es")
      .includes(search.toLocaleLowerCase("es").trim()),
  );
  return (
    <section aria-labelledby="pending-inbox-title">
      <div className="section-heading-row">
        <h2 id="pending-inbox-title">Postulaciones pendientes</h2>
        <UiButton onClick={resource.reload}>Actualizar postulaciones</UiButton>
      </div>
      <p className="muted-copy">
        Solicitudes que esperan tu decisión, con acceso directo al perfil del
        proyecto.
      </p>
      <FormField
        label="Buscar proyecto o perfil"
        type="search"
        value={search}
        onChange={(event) =>
          setParams(
            (current) => {
              const next = new URLSearchParams(current);
              event.target.value
                ? next.set("q", event.target.value)
                : next.delete("q");
              return next;
            },
            { replace: true },
          )
        }
      />
      <ResourceFeedback
        skeleton="notice"
        {...resource}
        onRetry={resource.reload}
      />
      {resource.data && !groups.length && (
        <p role="status">
          {search
            ? "No hay coincidencias para esta búsqueda."
            : "No tenés postulaciones pendientes."}
        </p>
      )}
      <div className="inbox-cards">
        {groups.map((group) => (
          <Card
            component="article"
            className="inbox-card"
            key={`${group.projectId}:${group.profileId}`}
          >
            <Chip
              label={`${group.count} ${group.count === 1 ? "pendiente" : "pendientes"}`}
            />
            <h3>{group.projectTitle}</h3>
            <p>{group.profileName}</p>
            <UiButton
              component={Link}
              to={`/proyectos/${group.projectId}?perfil=${group.profileId}#solicitudes`}
              aria-label={`Revisar postulaciones de ${group.profileName} en ${group.projectTitle}`}
            >
              Revisar postulaciones
            </UiButton>
          </Card>
        ))}
      </div>
    </section>
  );
}
