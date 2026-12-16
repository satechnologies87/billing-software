import { useState, useCallback } from "react";
import { adminApi, getApiError } from "../services/adminApi";

export function useWorkerLedger(projectId) {
  const [ledger, setLedger] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(
    async (workerId) => {
      if (!projectId || !workerId) return;
      setLoading(true);
      setError(null);
      try {
        const res = await adminApi.getWorkerLedger(projectId, workerId);
        setLedger(res);
      } catch (err) {
        setError(getApiError(err, "Failed to load ledger."));
      } finally {
        setLoading(false);
      }
    },
    [projectId]
  );

  const clear = useCallback(() => {
    setLedger(null);
    setError(null);
  }, []);

  return { ledger, loading, error, load, clear };
}
