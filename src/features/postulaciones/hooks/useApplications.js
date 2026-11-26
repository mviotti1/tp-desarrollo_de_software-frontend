import { useEffect, useState } from "react";
import { getApplications } from "../services/applicationService.js";
import { apiError } from "../../../shared/api/apiError.js";

export function useApplications(session, projectId, profileId, page) {
  const key = `${session?.token}:${projectId}:${profileId}:${page}`;
  const [result, setResult] = useState({
    loading: true,
    data: [],
    total: 0,
    totalPages: 0,
    error: "",
  });
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    if (!session || session.rol !== "colectivo") return;
    const controller = new AbortController();
    setResult({ loading: true, data: [], total: 0, totalPages: 0, error: "" });
    getApplications(projectId, profileId, page, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted)
          setResult({ loading: false, ...data, error: "", key });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setResult({
            loading: false,
            data: [],
            total: 0,
            totalPages: 0,
            error: apiError(error),
            key,
          });
      });
    return () => controller.abort();
  }, [session, projectId, profileId, page, revision]);
  const visibleResult =
    result.key === key
      ? result
      : { loading: true, data: [], total: 0, totalPages: 0, error: "" };
  return { ...visibleResult, refresh: () => setRevision((value) => value + 1) };
}
