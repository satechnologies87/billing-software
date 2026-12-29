import { useState, useEffect, useCallback } from "react";
import { adminApi, getApiError } from "../services/adminApi";

export function useProjectsApi() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await adminApi.getProjects();
      setProjects(list);
    } catch (err) {
      setError(getApiError(err, "Failed to load projects."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const create = useCallback(async (form, files = []) => {
    const project = await adminApi.createProject(form);
    setProjects((prev) => [project, ...prev]);

    if (files && files.length > 0) {
      try {
        await adminApi.uploadProjectImages(project.id, files);
        await reload();
      } catch {
        return { project, imagesFailed: true };
      }
    }

    return { project, imagesFailed: false };
  }, [reload]);

  const update = useCallback(async (id, form) => {
    const updated = await adminApi.updateProject(id, form);
    setProjects((prev) => prev.map((p) => (String(p.id) === String(id) ? updated : p)));
    return updated;
  }, []);

  const remove = useCallback(async (id) => {
    await adminApi.deleteProject(id);
    setProjects((prev) => prev.filter((p) => String(p.id) !== String(id)));
  }, []);

  return { projects, loading, error, reload, create, update, remove };
}
