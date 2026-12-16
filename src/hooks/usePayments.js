import { useState, useEffect, useCallback } from "react";
import { adminApi, getApiError } from "../services/adminApi";

export function usePayments(projectId, workerId = "") {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (workerId) params.assignment = workerId;
      const list = await adminApi.getPayments(projectId, params);
      setData(list || []);
    } catch (err) {
      setError(getApiError(err, "Failed to load payments."));
    } finally {
      setLoading(false);
    }
  }, [projectId, workerId]);

  useEffect(() => {
    reload();
  }, [reload]);

  const add = useCallback(
    async (body) => {
      const created = await adminApi.addPayment(projectId, body);
      await reload();
      return created;
    },
    [projectId, reload]
  );

  const remove = useCallback(
    async (id) => {
      await adminApi.deletePayment(projectId, id);
      await reload();
    },
    [projectId, reload]
  );

  return { data, loading, error, reload, add, remove };
}
