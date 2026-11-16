import { useResource } from "../../../shared/hooks/useResource.js";
import { getProjectHistory } from "../services/projectDetailService.js";

export function useProjectHistory(id) {
  return useResource((signal) => getProjectHistory(id, signal), [id]);
}
