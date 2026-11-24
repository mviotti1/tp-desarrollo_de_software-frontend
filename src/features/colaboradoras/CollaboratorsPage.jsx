import { CollaboratorsSkeleton } from "./CollaboratorsSkeleton.jsx";
import { Pagination } from "../../shared/components/Pagination.jsx";
import { useClientPagination } from "../../shared/hooks/useClientPagination.js";
import { SelectInput } from "../../shared/components/SelectInput.jsx";
import { Link, useSearchParams } from "react-router-dom";
import { useResource } from "../../shared/hooks/useResource.js";
import { ResourceFeedback } from "../../shared/components/ResourceFeedback.jsx";
import { useAuth } from "../auth/hooks/useAuth.js";
import { getCompatibleCollaborators } from "./collaboratorService.js";

export function CollaboratorsPage() {
  const { session } = useAuth();
  const [params, setParams] = useSearchParams();
  const profileId = params.get("id_perfil") || "";
  const search = params.get("q") || "";
  const resource = useResource(
    (signal) => getCompatibleCollaborators(session.id, profileId, signal),
    [profileId, session.token],
  );
  function update(key, value) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.delete("page");
        value ? next.set(key, value) : next.delete(key);
        return next;
      },
      { replace: true },
    );
  }
  const normalize = (text) =>
    text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const skillName = (id) =>
    resource.data?.skills.find((item) => item._id === String(id?._id || id))
      ?.titulo || "";
  const list = (resource.data?.collaborators || []).filter((item) =>
    normalize(
      [
        item.nombreFantasia,
        item.presentacion,
        ...(item.habilidades || []).map(skillName),
        ...(item.perfilesCompatibles || []).flatMap((match) => [
          match.proyecto.titulo,
          match.perfil.descripcion,
        ]),
      ]
        .filter(Boolean)
        .join(" "),
    ).includes(normalize(search)),
  );
  const pagination = useClientPagination(
    list,
    !resource.loading && !resource.error,
  );
  return (
    <section className="page-container wrap">
      <div className="page-head">
        <div>
          <h1>Talento para hacer equipo.</h1>
          <p className="page-intro">
            Personas que encajan con las búsquedas abiertas de tus proyectos.
          </p>
        </div>
      </div>
      <div className="project-toolbar">
        <label className="search-box">
          <span className="sr-only">Buscar colaboradoras</span>
          <input
            type="search"
            placeholder="Nombre público, habilidad, proyecto…"
            value={search}
            onChange={(event) => update("q", event.target.value)}
          />
        </label>
        <label className="private-heading">
          Perfil buscado{" "}
          <SelectInput
            value={profileId}
            onValueChange={(value) => update("id_perfil", value)}
          >
            <option value="">Todas mis búsquedas</option>
            {(resource.data?.searches || []).map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </SelectInput>
        </label>
      </div>
      <ResourceFeedback
        {...resource}
        onRetry={resource.reload}
        loadingContent={<CollaboratorsSkeleton />}
      />
      {!resource.loading && !resource.error && (
        <>
          <p className="catalog-count" role="status">
            {list.length} personas encontradas
          </p>
          <div
            className="project-grid"
            id="collaborator-results"
            tabIndex={-1}
            aria-label="Resultados de colaboradoras"
          >
            {pagination.items.map((item) => (
              <article
                className="project-card project-card--linked"
                key={item._id}
              >
                <h2 style={{ fontSize: 22 }}>{item.nombreFantasia}</h2>
                <p className="project-description">
                  {item.presentacion ||
                    "Esta persona todavía no agregó una presentación."}
                </p>
                {item.perfilesCompatibles?.length > 0 && (
                  <p className="muted-copy">
                    Encaja con:{" "}
                    {item.perfilesCompatibles
                      .map(
                        (match) =>
                          `${match.proyecto.titulo} · ${match.perfil.descripcion}`,
                      )
                      .join(" | ")}
                  </p>
                )}
                <div className="skill-list">
                  {item.habilidades.map((id) => (
                    <span key={String(id)}>
                      {skillName(id) || "Habilidad no disponible"}
                    </span>
                  ))}
                </div>
                <Link
                  className="card-detail-link card-cover-link"
                  to={`/colaboradoras/${item._id}`}
                  aria-label={`Ver perfil de ${item.nombreFantasia}`}
                >
                  Ver perfil ↗
                </Link>
                {item.aceptaNotificaciones && (
                  <Link
                    className="card-detail-link card-secondary-link"
                    to={`/mensajes?destinataria=${encodeURIComponent(item._id)}`}
                    aria-label={`Contactar a ${item.nombreFantasia} dentro de la plataforma`}
                  >
                    Contactar dentro de la plataforma ↗
                  </Link>
                )}
              </article>
            ))}
          </div>
          <Pagination
            {...pagination}
            resultsId="collaborator-results"
            label="Páginas de colaboradoras"
          />
          {!list.length &&
            (resource.data.searches.length ? (
              <p className="empty-state">
                No encontramos personas con esos criterios. Probá otra búsqueda
                o un perfil distinto.
              </p>
            ) : (
              <p className="empty-state">
                Todavía no tenés búsquedas abiertas. Cuando un proyecto tuyo
                busque un perfil, acá vas a ver quiénes encajan.
              </p>
            ))}
        </>
      )}
    </section>
  );
}
