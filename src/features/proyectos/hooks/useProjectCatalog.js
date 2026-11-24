import { useResource } from "../../../shared/hooks/useResource.js";
import { useClientPagination } from "../../../shared/hooks/useClientPagination.js";
import { useServerPagination } from "../../../shared/hooks/useServerPagination.js";
import { useDebouncedValue } from "../../../shared/hooks/useDebouncedValue.js";
import {
  getOrganizationProjects,
  getProjectPage,
} from "../services/projectService.js";
import { filterOpenProjects } from "../adapters/projectSearch.js";

const PAGE_SIZE = 9;

/*
El catálogo público busca y pagina en el backend. "Proyectos de nuestra organización" son solo
los propios (pocos): esos se traen completos y se buscan y paginan en el navegador.
*/
export function useProjectCatalog({ q, compatible, own, session }) {
  const text = useDebouncedValue(q);
  const server = useServerPagination(PAGE_SIZE);
  const resource = useResource(
    (signal) =>
      own
        ? getOrganizationProjects(session.id, signal).then((items) => ({
            items,
          }))
        : getProjectPage({
            q: text,
            compatible: compatible && session?.rol === "colaboradora",
            page: server.page,
            limit: PAGE_SIZE,
            signal,
          }),
    [
      own,
      compatible,
      session?.token,
      own ? "" : text,
      own ? 0 : server.page,
    ],
  );
  const ownList = own
    ? filterOpenProjects(resource.data?.items || [], q, session.id)
    : [];
  const client = useClientPagination(
    ownList,
    own && !resource.loading && !resource.error,
  );
  return own
    ? {
        resource,
        items: client.items,
        count: ownList.length,
        pagination: client,
      }
    : {
        resource,
        items: resource.data?.items || [],
        count: resource.data?.total ?? 0,
        pagination: server.fromResult(resource.data),
      };
}
