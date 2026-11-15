import { useState } from "react";
import { useAction } from "../../../shared/hooks/useAction.js";
import { deleteLog, saveLog } from "../services/projectDetailService.js";
import { sortProjectLogs } from "../adapters/projectLogs.js";

export function useProjectProgress({ project, logs, onChanged }) {
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const action = useAction();
  const sorted = sortProjectLogs(logs);
  const latest = sorted[0];
  const progress = latest?.porcentajeConcrecion ?? project.porcentajeConcrecion;
  async function submit(payload) {
    if (await action.run(() => saveLog(project._id, editing?._id, payload))) {
      setEditing(null);
      onChanged();
    }
  }
  async function confirmDelete() {
    if (await action.run(() => deleteLog(project._id, deleting._id))) {
      setDeleting(null);
      onChanged();
    }
  }
  return {
    editing,
    setEditing,
    deleting,
    setDeleting,
    action,
    sorted,
    latest,
    progress,
    submit,
    confirmDelete,
  };
}
