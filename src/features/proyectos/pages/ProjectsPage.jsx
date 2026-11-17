import { ProjectCatalogSkeleton } from "../components/ProjectCatalogSkeleton.jsx";
import { Pagination } from "../../../shared/components/Pagination.jsx";
import { useClientPagination } from "../../../shared/hooks/useClientPagination.js";
import { Link, useSearchParams } from "react-router-dom";
import { useProjectCatalog } from "../hooks/useProjectCatalog.js";
import { ResourceFeedback } from "../../../shared/components/ResourceFeedback.jsx";
import { ProjectCard } from "../components/ProjectCard.jsx";
import { useAuth } from "../../auth/hooks/useAuth.js";

export function ProjectsPage() {
  const { session } = useAuth();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";
  const compatible = params.get("compatibles") === "true";
  const own = params.get("propios") === "true" && session?.rol === "colectivo";
  const { resource, list } = useProjectCatalog({ q, compatible, own, session });
  const pagination = useClientPagination(
    list,
    !resource.loading && !resource.error,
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
  return (
    <section className="page-container wrap public-catalog">
      <div className="page-head">
        <div>
          <h1>
            {own
              ? "Proyectos de nuestra organización"
              : "Encontrá una causa para sumar."}
          </h1>
          <p className="page-intro">
            {own
              ? "Todos los proyectos de tu organización, con su estado actual."
              : "Proyectos que tienen perfiles con búsquedas abiertas."}
          </p>
        </div>
        {session?.rol === "colectivo" && (
          <Link className="button button-small" to="/proyectos/nuevo">
            Crear proyecto ↗
          </Link>
        )}
      </div>
      <div className="project-toolbar">
        <label className="search-box">
          <span className="sr-only">Buscar proyectos</span>
          <input
            type="search"
            placeholder="React, diseño, una organización…"
            value={q}
            onChange={(event) => update("q", event.target.value)}
          />
        </label>
        {session?.rol === "colectivo" && (
          <label className="checkbox-field">
            <input
              type="checkbox"
              checked={own}
              onChange={(event) =>
                update("propios", event.target.checked ? "true" : "")
              }
            />
            Solo proyectos de nuestra organización
          </label>
        )}
        {session?.rol === "colaboradora" && (
          <label className="checkbox-field">
            <input
              type="checkbox"
              checked={compatible}
              onChange={(event) =>
                update("compatibles", event.target.checked ? "true" : "")
              }
            />
            Compatibles con mis habilidades
          </label>
        )}
      </div>
      {compatible && !session && (
        <p className="form-note">
          Ingresá como colaboradora para buscar proyectos compatibles con tus
          habilidades.{" "}
          <Link
            className="small-link"
            to="/ingresar"
            state={{ from: "/proyectos?compatibles=true" }}
          >
            Ingresar
          </Link>
        </p>
      )}
      <ResourceFeedback
        {...resource}
        onRetry={resource.reload}
        loadingContent={<ProjectCatalogSkeleton />}
      />
      {!resource.loading && !resource.error && (
        <>
          <p className="catalog-count" role="status">
            {list.length}{" "}
            {own
              ? "proyectos de nuestra organización"
              : "proyectos con búsquedas abiertas"}
          </p>
          <div
            className="project-grid"
            id="project-results"
            tabIndex={-1}
            aria-label="Resultados de proyectos"
          >
            {pagination.items.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
          <Pagination
            {...pagination}
            resultsId="project-results"
            label="Páginas de proyectos"
          />
          {!list.length && (
            <p className="empty-state">
              No encontramos proyectos con esos criterios. Probá otra búsqueda.
            </p>
          )}
        </>
      )}
    </section>
  );
}
