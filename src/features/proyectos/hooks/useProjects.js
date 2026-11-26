import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getProjectPage } from "../services/projectService.js";
import { useDebouncedValue } from "../../../shared/hooks/useDebouncedValue.js";

// La portada muestra hasta 6 proyectos con búsquedas abiertas y cuántos hay en total.
export const HOME_PROJECTS = 6;

export function useProjects() {
  const [params, setParams] = useSearchParams();
  const search = params.get("q") || "";
  const text = useDebouncedValue(search);
  const setSearch = (value) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        value ? next.set("q", value) : next.delete("q");
        return next;
      },
      { replace: true },
    );
  const [result, setResult] = useState({ items: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    // El backend busca y cuenta: solo hace falta la primera página.
    getProjectPage({
      q: text,
      page: 1,
      limit: HOME_PROJECTS,
      signal: controller.signal,
    })
      .then((data) => {
        if (!controller.signal.aborted) setResult(data);
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setError(
            "No pudimos cargar los proyectos. Probá de nuevo en unos instantes.",
          );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [text, attempt]);
  return {
    search,
    setSearch,
    projects: result.items,
    found: result.total,
    loading,
    error,
    retry: () => setAttempt((value) => value + 1),
  };
}
