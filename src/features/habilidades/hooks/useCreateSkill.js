import { useEffect, useRef, useState } from "react";
import { apiError } from "../../../shared/api/apiError.js";
import { createSkill } from "../services/skillService.js";

export function useCreateSkill(onBusyChange) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const request = useRef(null);
  const busy = useRef(false);
  useEffect(() => () => request.current?.abort(), []);

  async function add({ title, description, options }) {
    if (busy.current) return null;
    setError("");
    const titulo = title.trim();
    const descripcion = description.trim();
    if (!titulo || !descripcion) {
      setError("Completá el nombre y una breve descripción de la habilidad.");
      return null;
    }
    const existing = options.find(
      (skill) => skill.codigo === titulo.replaceAll(" ", "_"),
    );
    if (existing) return { skill: existing, created: false };
    busy.current = true;
    setPending(true);
    onBusyChange?.(true);
    const controller = new AbortController();
    request.current = controller;
    try {
      const skill = await createSkill(
        { titulo, descripcion },
        controller.signal,
      );
      return controller.signal.aborted ? null : { skill, created: true };
    } catch (err) {
      if (!controller.signal.aborted) setError(apiError(err));
      return null;
    } finally {
      busy.current = false;
      if (!controller.signal.aborted) {
        setPending(false);
        onBusyChange?.(false);
      }
    }
  }
  return { add, pending, error, clearError: () => setError("") };
}
