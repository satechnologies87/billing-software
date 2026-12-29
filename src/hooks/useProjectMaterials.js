import { useState, useEffect, useCallback } from "react";
import { adminApi, getApiError } from "../services/adminApi";

export function useProjectMaterials(projectId, filters = {}) {
  const [entries, setEntries] = useState([]);
  const [summary, setSummary] = useState({
    entries: 0,
    total_amount: 0,
    by_category: [],
    by_material: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const date = filters.date || "";
  const from = filters.from || "";
  const to = filters.to || "";
  const category = filters.category || "";
  const material = filters.material || "";
  const status = filters.status || "";

  const reload = useCallback(async () => {
    if (!projectId) {
      setEntries([]);
      setSummary({ entries: 0, total_amount: 0, by_category: [], by_material: [] });
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    const params = { date, from, to, category, material, status };

    try {
      const [list, sum] = await Promise.all([
        adminApi.getProjectMaterials(projectId, params),
        adminApi.getProjectMaterialSummary(projectId, params),
      ]);
      setEntries(list || []);
      setSummary(sum);
    } catch (err) {
      setError(getApiError(err, "Failed to load project materials."));
    } finally {
      setLoading(false);
    }
  }, [projectId, date, from, to, category, material, status]);

  useEffect(() => {
    reload();
  }, [reload]);

  const add = useCallback(
    async (body) => {
      const created = await adminApi.createProjectMaterial(projectId, body);
      await reload();
      return created;
    },
    [projectId, reload]
  );

  const update = useCallback(
    async (id, body) => {
      const updated = await adminApi.updateProjectMaterial(projectId, id, body);
      await reload();
      return updated;
    },
    [projectId, reload]
  );

  const remove = useCallback(
    async (id) => {
      await adminApi.deleteProjectMaterial(projectId, id);
      await reload();
    },
    [projectId, reload]
  );

  return { entries, summary, loading, error, reload, add, update, remove };
}
