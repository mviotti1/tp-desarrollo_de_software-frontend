import { useResource } from "../../../shared/hooks/useResource.js";
import { getProjectCatalog } from "../services/projectService.js";
import { filterOpenProjects } from "../adapters/projectSearch.js";

export function useProjectCatalog({ q, compatible, own, session }) {
  const resource = useResource(
    (signal) =>
      getProjectCatalog({
        compatible: compatible && session?.rol === "colaboradora",
        signal,
      }),
    [compatible, session?.token],
  );
  return {
    resource,
    list: filterOpenProjects(
      resource.data || [],
      q,
      own ? session.id : undefined,
    ),
  };
}
