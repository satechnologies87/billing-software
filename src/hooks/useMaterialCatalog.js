import { useState, useEffect, useCallback } from "react";
import { adminApi, getApiError } from "../services/adminApi";

export function useMaterialCatalog(categoryId = "") {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = categoryId ? { category: categoryId } : {};
      const list = await adminApi.getMaterialCatalog(params);
      setData(list || []);
    } catch (err) {
      setError(getApiError(err, "Failed to load materials catalog."));
    } finally {
      setLoading(false);
    }
  }, [categoryId]);

  useEffect(() => {
    reload();
  }, [reload]);

  const add = useCallback(
    async (body) => {
      const created = await adminApi.createMaterial(body);
      await reload();
      return created;
    },
    [reload]
  );

  const update = useCallback(
    async (id, body) => {
      const updated = await adminApi.updateMaterial(id, body);
      await reload();
      return updated;
    },
    [reload]
  );

  const remove = useCallback(
    async (id) => {
      await adminApi.deleteMaterial(id);
      await reload();
    },
    [reload]
  );

  const archive = useCallback(
    async (id) => {
      await adminApi.updateMaterial(id, { is_active: false });
      await reload();
    },
    [reload]
  );

  return { data, loading, error, reload, add, update, remove, archive };
}
