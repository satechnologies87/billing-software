import { useState, useEffect, useCallback } from "react";
import { adminApi, getApiError } from "../services/adminApi";

export function useWorkerSummary(projectId) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    setError(null);
    try {
      const summary = await adminApi.getWorkerSummary(projectId);
      setData(summary);
    } catch (err) {
      setError(getApiError(err, "Failed to load worker summary."));
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, loading, error, reload };
}
