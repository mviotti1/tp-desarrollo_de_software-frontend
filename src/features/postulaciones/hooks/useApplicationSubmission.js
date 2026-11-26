import { useEffect, useRef, useState } from "react";
import { apiError } from "../../../shared/api/apiError.js";
import { applyToProfile } from "../services/applicationService.js";
import { missingRequiredSkills } from "../adapters/applicationEligibility.js";

export function useApplicationSubmission({
  session,
  projectId,
  profile,
  applicant,
  skillCatalog,
  onApplied,
}) {
  const [anonymous, setAnonymous] = useState(false);
  const [pending, setPending] = useState(false);
  const [posted, setPosted] = useState(false);
  const [error, setError] = useState("");
  const request = useRef(null);
  const busy = useRef(false);
  const profileId = profile?._id || profile?.id;
  useEffect(() => {
    setPosted(false);
    setError("");
    setAnonymous(false);
    setPending(false);
    busy.current = false;
    return () => request.current?.abort();
  }, [session?.token, projectId, profileId]);
  const missingSkills = missingRequiredSkills(
    profile,
    applicant.skills,
    skillCatalog,
  );
  const matches = missingSkills.length === 0;
  const alreadyCollaborating = (applicant.collaborations || []).some(
    (item) => String(item.id_proyecto?._id || item.id_proyecto) === projectId,
  );

  async function submit() {
    if (
      busy.current ||
      posted ||
      alreadyCollaborating ||
      !matches ||
      applicant.loading ||
      applicant.error ||
      applicant.skills.length === 0
    )
      return;
    busy.current = true;
    setPending(true);
    setError("");
    const controller = new AbortController();
    request.current = controller;
    try {
      await applyToProfile(
        projectId,
        profileId,
        applicant.skills,
        anonymous,
        controller.signal,
      );
      if (!controller.signal.aborted) {
        setPosted(true);
        onApplied?.();
      }
    } catch (err) {
      if (!controller.signal.aborted) setError(apiError(err));
    } finally {
      if (request.current === controller) busy.current = false;
      if (!controller.signal.aborted) setPending(false);
    }
  }
  return {
    anonymous,
    setAnonymous,
    pending,
    posted,
    error,
    matches,
    alreadyCollaborating,
    missingSkills,
    submit,
  };
}
