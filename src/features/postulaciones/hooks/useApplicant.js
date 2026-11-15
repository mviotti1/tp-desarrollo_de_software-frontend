import { useEffect, useState } from "react";
import { getApplicant } from "../services/applicationService.js";
import { apiError } from "../../../shared/api/apiError.js";

export function useApplicant(session, enabled = true) {
  const [result, setResult] = useState({
    loading: true,
    skills: [],
    error: "",
  });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!enabled || !session || session.rol !== "colaboradora") {
      setResult({ loading: false, skills: [], error: "" });
      return;
    }
    const controller = new AbortController();
    setResult({ loading: true, skills: [], error: "" });
    getApplicant(session, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted)
          setResult({
            loading: false,
            ...data,
            error: "",
            token: session.token,
          });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setResult({
            loading: false,
            skills: [],
            error: apiError(error),
            token: session.token,
          });
      });
    return () => controller.abort();
  }, [session, attempt, enabled]);
  const visibleResult =
    enabled && result.token === session?.token
      ? result
      : { loading: true, skills: [], error: "" };
  return { ...visibleResult, retry: () => setAttempt((value) => value + 1) };
}
