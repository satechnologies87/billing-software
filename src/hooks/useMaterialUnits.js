import { useState, useEffect, useCallback } from "react";
import { adminApi, getApiError } from "../services/adminApi";

export function useMaterialUnits() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await adminApi.getMaterialUnits();
      setData(list || []);
    } catch (err) {
      setError(getApiError(err, "Failed to load units."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, loading, error, reload };
}
