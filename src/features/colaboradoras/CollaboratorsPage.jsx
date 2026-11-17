import { CollaboratorsSkeleton } from "./CollaboratorsSkeleton.jsx";
import { Pagination } from "../../shared/components/Pagination.jsx";
import { useClientPagination } from "../../shared/hooks/useClientPagination.js";
import { SelectInput } from "../../shared/components/SelectInput.jsx";
import { Link, useSearchParams } from "react-router-dom";
import { useResource } from "../../shared/hooks/useResource.js";
import { ResourceFeedback } from "../../shared/components/ResourceFeedback.jsx";
import { useAuth } from "../auth/hooks/useAuth.js";
import { getCollaborators } from "./collaboratorService.js";

export function CollaboratorsPage() {
  const { session } = useAuth();
  const [params, setParams] = useSearchParams();
  const profileId = params.get("id_perfil") || "";
  const search = params.get("q") || "";
  const resource = useResource(
    (signal) => getCollaborators(profileId, signal),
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
            {session.rol === "colectivo"
              ? "Encontrá personas con habilidades que puedan sumar a tu proyecto."
              : "Conocé a otras personas y las habilidades que comparten con la comunidad."}
          </p>
        </div>
      </div>
      <div className="project-toolbar">
        <label className="search-box">
          <span className="sr-only">Buscar colaboradoras</span>
          <input
            type="search"
            placeholder="Nombre público, habilidad…"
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
            <option value="">Todos los perfiles</option>
            {(resource.data?.profiles || []).map((profile) => (
              <option key={profile._id} value={profile._id}>
                {profile.descripcion}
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
                {session.rol === "colectivo" && item.aceptaNotificaciones && (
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
          {!list.length && (
            <p className="empty-state">
              No encontramos personas con esos criterios. Probá otra búsqueda o
              un perfil distinto.
            </p>
          )}
        </>
      )}
    </section>
  );
}
