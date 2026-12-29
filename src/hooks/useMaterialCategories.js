import { useState, useEffect, useCallback } from "react";
import { adminApi, getApiError } from "../services/adminApi";

export function useMaterialCategories() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await adminApi.getMaterialCategories();
      setData(list || []);
    } catch (err) {
      setError(getApiError(err, "Failed to load categories."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const add = useCallback(
    async (body) => {
      const created = await adminApi.createMaterialCategory(body);
      await reload();
      return created;
    },
    [reload]
  );

  const update = useCallback(
    async (id, body) => {
      const updated = await adminApi.updateMaterialCategory(id, body);
      await reload();
      return updated;
    },
    [reload]
  );

  const remove = useCallback(
    async (id) => {
      await adminApi.deleteMaterialCategory(id);
      await reload();
    },
    [reload]
  );

  const archive = useCallback(
    async (id) => {
      await adminApi.updateMaterialCategory(id, { is_active: false });
      await reload();
    },
    [reload]
  );

  return { data, loading, error, reload, add, update, remove, archive };
}
