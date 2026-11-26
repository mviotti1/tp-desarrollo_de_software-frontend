import { useResource } from "../../../shared/hooks/useResource.js";
import { useAction } from "../../../shared/hooks/useAction.js";
import {
  closeProject,
  getProjectDetail,
} from "../services/projectDetailService.js";

export function useProjectDetail(id) {
  const resource = useResource((signal) => getProjectDetail(id, signal), [id], {
    keepOnReload: true,
  });
  const action = useAction();
  async function close() {
    const success = await action.run(() => closeProject(id));
    if (success) resource.reload();
    return success;
  }
  return { resource, action, close };
}
