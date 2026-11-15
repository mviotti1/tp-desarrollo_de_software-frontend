import { useEffect, useMemo, useState } from "react";
import { getProjects } from "../services/projectService.js";
import { useSearchParams } from "react-router-dom";

const normalize = (value) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export function useProjects() {
  const [params, setParams] = useSearchParams();
  const search = params.get("q") || "";
  const setSearch = (value) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        value ? next.set("q", value) : next.delete("q");
        return next;
      },
      { replace: true },
    );
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    getProjects(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted)
          setItems(data.filter((project) => project.openProfileCount > 0));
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
  }, [attempt]);
  const projects = useMemo(
    () =>
      items.filter((project) =>
        normalize(
          [
            project.title,
            project.organization,
            project.description,
            ...project.skills,
            ...project.profileDescriptions,
          ].join(" "),
        ).includes(normalize(search.trim())),
      ),
    [items, search],
  );
  return {
    search,
    setSearch,
    projects,
    loading,
    error,
    total: items.length,
    retry: () => setAttempt((value) => value + 1),
  };
}
