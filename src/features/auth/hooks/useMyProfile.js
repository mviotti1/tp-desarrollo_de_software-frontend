import { useResource } from "../../../shared/hooks/useResource.js";
import { getMyProfile } from "../services/myProfileService.js";
import { useState } from "react";

export function useMyProfile(session) {
  const [updated, setUpdated] = useState(null);
  const resource = useResource(
    (signal) => getMyProfile(session, signal),
    [session.token],
  );
  return {
    ...resource,
    data:
      updated?.token === session.token && resource.data
        ? { ...resource.data, person: updated.person }
        : resource.data,
    replaceProfile: (person) => setUpdated({ token: session.token, person }),
    reload: () => {
      setUpdated(null);
      resource.reload();
    },
  };
}
