import { useEffect, useRef, useState } from "react";
import { apiError } from "../../../shared/api/apiError.js";
import { useApplications } from "./useApplications.js";
import { decideApplication } from "../services/applicationService.js";

export function useApplicationReview({
  session,
  projectId,
  profileId,
  page,
  projectFinished,
  onChanged,
}) {
  const applications = useApplications(session, projectId, profileId, page);
  const [confirmation, setConfirmation] = useState(null);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const request = useRef(null);
  const busy = useRef(false);
  useEffect(() => {
    setConfirmation(null);
    setNotice("");
    setError("");
    setPending(false);
    busy.current = false;
    return () => request.current?.abort();
  }, [session?.token, projectId, profileId, page]);
  function requestDecision(decision) {
    setConfirmation(decision);
    setError("");
    setNotice("");
  }
  async function decide() {
    if (!confirmation || busy.current) return;
    const decision = confirmation;
    if (projectFinished && decision.state === "aceptada") {
      setConfirmation(null);
      setError(
        "El proyecto está finalizado y ya no admite nuevas colaboraciones.",
      );
      return;
    }
    busy.current = true;
    setPending(true);
    setError("");
    setNotice("");
    const controller = new AbortController();
    request.current = controller;
    try {
      await decideApplication(
        projectId,
        profileId,
        decision.id,
        decision.state,
        controller.signal,
      );
      if (!controller.signal.aborted) {
        setConfirmation(null);
        setNotice(
          decision.state === "aceptada"
            ? "Postulación aceptada. La colaboración ya está creada."
            : "Postulación rechazada.",
        );
        applications.refresh();
        onChanged?.();
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        setError(apiError(err));
        applications.refresh();
      }
    } finally {
      if (request.current === controller) busy.current = false;
      if (!controller.signal.aborted) setPending(false);
    }
  }
  return {
    applications,
    confirmation,
    setConfirmation,
    pending,
    notice,
    error,
    requestDecision,
    decide,
  };
}
