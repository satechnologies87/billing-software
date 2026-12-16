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
      } catch {
        return { project, imagesFailed: true };
      }
    }

    return { project, imagesFailed: false };
  }, []);

  return { projects, loading, error, reload, create };
}
