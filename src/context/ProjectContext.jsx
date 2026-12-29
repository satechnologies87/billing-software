import React, { createContext, useContext, useState, useMemo, useCallback } from "react";
import { useProjectsApi } from "../hooks/useProjectsApi";

const ProjectContext = createContext(null);

const STORAGE_KEY = "activeProject";

const readStoredProjectId = () => {
  try {
    return sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

const writeStoredProjectId = (id) => {
  try {
    if (id == null) {
      sessionStorage.removeItem(STORAGE_KEY);
    } else {
      sessionStorage.setItem(STORAGE_KEY, String(id));
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
};

export function ProjectProvider({ children }) {
  const { projects, loading, error, reload, create, update, remove } = useProjectsApi();
  const [selectedId, setSelectedId] = useState(() => readStoredProjectId());

  const selectProject = useCallback((projectOrId) => {
    const id = projectOrId && typeof projectOrId === "object" ? projectOrId.id : projectOrId;
    const normalized = id != null ? String(id) : null;
    setSelectedId(normalized);
    writeStoredProjectId(normalized);
  }, []);

  const addProject = useCallback(
    async (form, files) => {
      const result = await create(form, files);
      if (result?.project?.id != null) {
        selectProject(result.project.id);
      }
      return result;
    },
    [create, selectProject]
  );

  const updateProject = useCallback(
    async (id, form) => {
      return await update(id, form);
    },
    [update]
  );

  const deleteProject = useCallback(
    async (id) => {
      await remove(id);
      if (String(selectedId) === String(id)) {
        selectProject(null);
      }
    },
    [remove, selectedId, selectProject]
  );

  const activeProject = useMemo(
    () => projects.find((p) => String(p.id) === String(selectedId)) || null,
    [projects, selectedId]
  );

  const value = useMemo(
    () => ({
      projects,
      activeProject,
      selectProject,
      addProject,
      updateProject,
      deleteProject,
      reload,
      loading,
      error,
    }),
    [
      projects,
      activeProject,
      selectProject,
      addProject,
      updateProject,
      deleteProject,
      reload,
      loading,
      error,
    ]
  );

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
}

export function useProjects() {
  const ctx = useContext(ProjectContext);
  if (!ctx) {
    throw new Error("useProjects must be used within a ProjectProvider");
  }
  return ctx;
}
