import { useEffect, useRef, useState } from "react";
import {
  getProjectSkills,
  saveNewProfile,
  saveNewProject,
} from "../services/createProjectService.js";
import { apiError } from "../../../shared/api/apiError.js";
import { getProfileCatalog } from "../services/projectDetailService.js";

export function useCreateProject() {
  const [skills, setSkills] = useState([]);
  const [existingProfiles, setExistingProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [catalogError, setCatalogError] = useState("");
  const [savedProfiles, setSavedProfiles] = useState([]);
  const [profilePending, setProfilePending] = useState(false);
  const [projectPending, setProjectPending] = useState(false);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const profileBusy = useRef(false);
  const projectBusy = useRef(false);
  const profileRequest = useRef(null);
  const projectRequest = useRef(null);
  useEffect(
    () => () => {
      profileRequest.current?.abort();
      projectRequest.current?.abort();
    },
    [],
  );
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setCatalogError("");
    Promise.all([
      getProjectSkills(controller.signal),
      getProfileCatalog(controller.signal),
    ])
      .then(([catalogSkills, profiles]) => {
        if (!controller.signal.aborted) {
          setSkills(catalogSkills);
          setExistingProfiles(profiles);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) setCatalogError(apiError(err));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [attempt]);
  async function addProfile(payload) {
    if (profileBusy.current || projectBusy.current) return false;
    profileBusy.current = true;
    setProfilePending(true);
    setError("");
    const controller = new AbortController();
    profileRequest.current = controller;
    try {
      const profile = await saveNewProfile(payload, controller.signal);
      if (controller.signal.aborted) return false;
      setExistingProfiles((current) =>
        current.some((item) => item._id === profile._id)
          ? current
          : [...current, profile],
      );
      setSavedProfiles((current) =>
        current.some((item) => item._id === profile._id)
          ? current
          : [...current, { ...profile, origin: "created" }],
      );
      return true;
    } finally {
      profileBusy.current = false;
      if (!controller.signal.aborted) setProfilePending(false);
    }
  }
  function addExistingProfile(id) {
    if (profileBusy.current || projectBusy.current) return false;
    const profile = existingProfiles.find((item) => item._id === id);
    if (!profile || savedProfiles.some((item) => item._id === id)) return false;
    setSavedProfiles((current) =>
      current.some((item) => item._id === id)
        ? current
        : [...current, { ...profile, origin: "existing" }],
    );
    return true;
  }
  function removeSelectedProfile(id) {
    if (!profileBusy.current && !projectBusy.current)
      setSavedProfiles((current) => current.filter((item) => item._id !== id));
  }
  function addSkill(skill) {
    setSkills((current) =>
      current.some((item) => item.codigo === skill.codigo)
        ? current
        : [...current, skill],
    );
  }
  async function createProject({ titulo, descripcion }) {
    if (projectBusy.current || profileBusy.current) return null;
    if (!titulo.trim() || !descripcion.trim()) {
      setError("Completá el título y la descripción del proyecto.");
      return null;
    }
    if (!savedProfiles.length) {
      setError("Agregá al menos un perfil antes de publicar el proyecto.");
      return null;
    }
    projectBusy.current = true;
    setProjectPending(true);
    setError("");
    const controller = new AbortController();
    projectRequest.current = controller;
    try {
      const project = await saveNewProject(
        {
          titulo: titulo.trim(),
          descripcion: descripcion.trim(),
          perfilesRequeridos: savedProfiles.map((profile) => profile._id),
        },
        controller.signal,
      );
      return controller.signal.aborted ? null : project;
    } catch (err) {
      if (!controller.signal.aborted)
        setError(
          `${apiError(err)} Los perfiles ya guardados se conservan en esta pantalla; reintentar no los vuelve a crear. Si la conexión se interrumpió, revisá tus proyectos antes de volver a publicar.`,
        );
      return null;
    } finally {
      projectBusy.current = false;
      if (!controller.signal.aborted) setProjectPending(false);
    }
  }
  return {
    skills,
    existingProfiles,
    addExistingProfile,
    removeSelectedProfile,
    addSkill,
    loading,
    catalogError,
    savedProfiles,
    profilePending,
    projectPending,
    error,
    addProfile,
    createProject,
    retry: () => setAttempt((value) => value + 1),
  };
}
