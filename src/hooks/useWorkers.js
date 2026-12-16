import { useState, useEffect, useCallback } from "react";
import { adminApi, getApiError } from "../services/adminApi";

export function useWorkers(projectId, filters = {}) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const department = filters.department || "";
  const active = filters.active;

  const reload = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (department) params.department = department;
      if (active !== undefined && active !== null && active !== "") {
        params.active = active;
      }
      const list = await adminApi.getWorkers(projectId, params);
      setData(list || []);
    } catch (err) {
      setError(getApiError(err, "Failed to load workers."));
    } finally {
      setLoading(false);
    }
  }, [projectId, department, active]);

  useEffect(() => {
    reload();
  }, [reload]);

  const add = useCallback(
    async (body) => {
      const created = await adminApi.addWorker(projectId, body);
      await reload();
      return created;
    },
    [projectId, reload]
  );

  const update = useCallback(
    async (id, body) => {
      const updated = await adminApi.updateWorker(projectId, id, body);
      await reload();
      return updated;
    },
    [projectId, reload]
  );

  const remove = useCallback(
    async (id) => {
      await adminApi.removeWorker(projectId, id);
      await reload();
    },
    [projectId, reload]
  );

  return { data, loading, error, reload, add, update, remove };
}
