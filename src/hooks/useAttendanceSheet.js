import { useState, useEffect, useCallback, useMemo } from "react";
import { adminApi, getApiError } from "../services/adminApi";

export function useAttendanceSheet(projectId, date) {
  const [data, setData] = useState([]);
  const [marks, setMarks] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    if (!projectId || !date) return;
    setLoading(true);
    setError(null);
    try {
      const sheet = await adminApi.getAttendanceSheet(projectId, date);
      const list = sheet || [];
      setData(list);
      const initial = {};
      list.forEach((row) => {
        initial[row.assignment] = row.status || null;
      });
      setMarks(initial);
    } catch (err) {
      setError(getApiError(err, "Failed to load attendance sheet."));
    } finally {
      setLoading(false);
    }
  }, [projectId, date]);

  useEffect(() => {
    reload();
  }, [reload]);

  const setStatus = useCallback((assignmentId, status) => {
    setMarks((prev) => ({
      ...prev,
      [assignmentId]: prev[assignmentId] === status ? null : status,
    }));
  }, []);

  const markAll = useCallback(
    (status, onlyUnmarked = true) => {
      setMarks((prev) => {
        const next = { ...prev };
        data.forEach((row) => {
          if (!onlyUnmarked || !next[row.assignment]) {
            next[row.assignment] = status;
          }
        });
        return next;
      });
    },
    [data]
  );

  const dirtyCount = useMemo(() => {
    let count = 0;
    data.forEach((row) => {
      if ((marks[row.assignment] || null) !== (row.status || null)) {
        count += 1;
      }
    });
    return count;
  }, [data, marks]);

  const dirty = dirtyCount > 0;

  const counts = useMemo(() => {
    const res = { present: 0, half_day: 0, absent: 0, unmarked: 0 };
    data.forEach((row) => {
      const st = marks[row.assignment];
      if (st === "present") res.present += 1;
      else if (st === "half_day") res.half_day += 1;
      else if (st === "absent") res.absent += 1;
      else res.unmarked += 1;
    });
    return res;
  }, [data, marks]);

  const estimatedWages = useMemo(() => {
    return data.reduce((sum, row) => {
      const st = marks[row.assignment];
      const rate = Number(row.day_rate) || 0;
      if (st === "present") return sum + rate;
      if (st === "half_day") return sum + rate * 0.5;
      return sum;
    }, 0);
  }, [data, marks]);

  const save = useCallback(async () => {
    if (!projectId || !date) return;
    setSaving(true);
    setError(null);
    try {
      const entries = data
        .filter((row) => marks[row.assignment])
        .map((row) => ({
          assignment: row.assignment,
          status: marks[row.assignment],
        }));
      await adminApi.saveAttendanceBulk(projectId, date, entries);
      await reload();
      return true;
    } catch (err) {
      setError(getApiError(err, "Failed to save attendance."));
      return false;
    } finally {
      setSaving(false);
    }
  }, [projectId, date, data, marks, reload]);

  return {
    data,
    marks,
    loading,
    saving,
    error,
    reload,
    setStatus,
    markAll,
    dirty,
    dirtyCount,
    counts,
    estimatedWages,
    save,
  };
}
