import { useResource } from "../../../shared/hooks/useResource.js";
import { getMyProfile } from "../services/myProfileService.js";

export function useMyProfile(session) {
  return useResource(
    (signal) => getMyProfile(session, signal),
    [session.token],
  );
}
