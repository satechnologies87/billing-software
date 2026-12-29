import { useState, useEffect, useCallback } from "react";
import { adminApi, getApiError } from "../services/adminApi";

export function useSuppliers() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await adminApi.getSuppliers();
      setData(list || []);
    } catch (err) {
      setError(getApiError(err, "Failed to load suppliers."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const add = useCallback(
    async (body) => {
      const created = await adminApi.createSupplier(body);
      await reload();
      return created;
    },
    [reload]
  );

  const update = useCallback(
    async (id, body) => {
      const updated = await adminApi.updateSupplier(id, body);
      await reload();
      return updated;
    },
    [reload]
  );

  const remove = useCallback(
    async (id) => {
      await adminApi.deleteSupplier(id);
      await reload();
    },
    [reload]
  );

  return { data, loading, error, reload, add, update, remove };
}
