import { useEffect, useState } from "react";
import { getMyCollaborations } from "../services/collaborationService.js";
import { apiError } from "../../../shared/api/apiError.js";

export function useCollaborations(session) {
  const [result, setResult] = useState({ loading: true, data: [], error: "" });
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    if (!session) return;
    const controller = new AbortController();
    setResult({ loading: true, data: [], error: "" });
    getMyCollaborations(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted)
          setResult({ loading: false, data, error: "", token: session.token });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setResult({
            loading: false,
            data: [],
            error: apiError(error),
            token: session.token,
          });
      });
    return () => controller.abort();
  }, [session, revision]);
  const visibleResult =
    session?.token === result.token
      ? result
      : { loading: true, data: [], error: "" };
  return { ...visibleResult, refresh: () => setRevision((value) => value + 1) };
}
