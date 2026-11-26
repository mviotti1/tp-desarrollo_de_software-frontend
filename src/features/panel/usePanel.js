import { useEffect, useState } from "react";
import { apiError } from "../../shared/api/apiError.js";
import { getNotifications, getPanelProjects } from "./panelService.js";

export function usePanel(session) {
  const [projects, setProjects] = useState({
    loading: true,
    data: [],
    total: 0,
    error: "",
  });
  const [notifications, setNotifications] = useState({
    loading: true,
    data: [],
    total: 0,
    error: "",
  });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setProjects({ loading: true, data: [], total: 0, error: "" });
    setNotifications({ loading: true, data: [], total: 0, error: "" });
    getPanelProjects(session, controller.signal)
      .then(({ data, total }) => {
        if (!controller.signal.aborted)
          setProjects({ loading: false, data, total, error: "" });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setProjects({
            loading: false,
            data: [],
            total: 0,
            error: apiError(error),
          });
      });
    getNotifications(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted)
          setNotifications({
            loading: false,
            data: result.data,
            total: result.total,
            error: "",
          });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setNotifications({
            loading: false,
            data: [],
            total: 0,
            error: apiError(error),
          });
      });
    return () => controller.abort();
  }, [session, attempt]);
  return {
    projects,
    notifications,
    retry: () => setAttempt((value) => value + 1),
  };
}
