import React, { useState, useEffect, useMemo } from "react";
import { X, Search } from "lucide-react";
import { adminApi, getApiError } from "../../../services/adminApi";
import { useDepartments } from "../../../hooks/useDepartments";
import { inr } from "../../../utils/format";

export default function WorkerFormModal({
  isOpen,
  onClose,
  worker = null,
  onSave,
}) {
  const isEdit = Boolean(worker);
  const { data: departments } = useDepartments();

  const [mode, setMode] = useState("new"); // "new" | "existing"
  const [pool, setPool] = useState([]);
  const [poolLoading, setPoolLoading] = useState(false);
  const [poolSearch, setPoolSearch] = useState("");
  const [labourerId, setLabourerId] = useState("");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [department, setDepartment] = useState("");
  const [wageType, setWageType] = useState("daily");
  const [wageRate, setWageRate] = useState("");
  const [workingDays, setWorkingDays] = useState("6");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (worker) {
      setMode("new");
      setName(worker.labourer_name || "");
      setPhone(worker.labourer_phone || "");
      setDepartment(worker.department_id ? String(worker.department_id) : "");
      setWageType(worker.wage_type || "daily");
      setWageRate(worker.wage_rate != null ? String(worker.wage_rate) : "");
      setWorkingDays(
        worker.working_days_per_week != null
          ? String(worker.working_days_per_week)
          : "6"
      );
    } else {
      setMode("new");
      setLabourerId("");
      setPoolSearch("");
      setName("");
      setPhone("");
      setDepartment("");
      setWageType("daily");
      setWageRate("");
      setWorkingDays("6");
    }
  }, [isOpen, worker]);

  useEffect(() => {
    if (!isOpen || isEdit || mode !== "existing") return;
    let cancelled = false;
    setPoolLoading(true);
    adminApi
      .getLabourerPool()
      .then((list) => {
        if (!cancelled) setPool(list || []);
      })
      .catch(() => {
        if (!cancelled) setPool([]);
      })
      .finally(() => {
        if (!cancelled) setPoolLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, isEdit, mode]);

  const filteredPool = useMemo(() => {
    const q = poolSearch.trim().toLowerCase();
    if (!q) return pool;
    return pool.filter(
      (p) =>
        p.name?.toLowerCase().includes(q) ||
        p.phone?.toLowerCase().includes(q) ||
        p.department_name?.toLowerCase().includes(q)
    );
  }, [pool, poolSearch]);

  const perDayHint = useMemo(() => {
    if (wageType !== "weekly") return null;
    const rate = Number(wageRate);
    const days = Number(workingDays);
    if (!rate || !days || days <= 0) return null;
    return Math.round(rate / days);
  }, [wageType, wageRate, workingDays]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const body = {
        wage_type: wageType,
        wage_rate: Number(wageRate),
      };
      if (wageType === "weekly") {
        body.working_days_per_week = Number(workingDays) || 6;
      }

      if (isEdit) {
        body.name = name.trim();
        body.phone = phone.trim();
        if (department) body.department = Number(department);
      } else if (mode === "existing") {
        body.labourer_id = Number(labourerId);
      } else {
        body.name = name.trim();
        body.phone = phone.trim();
        body.department = Number(department);
      }

      await onSave(body);
      onClose();
    } catch (err) {
      setError(getApiError(err, "Failed to save worker."));
    } finally {
      setSaving(false);
    }
  };

  const canSubmit =
    !saving &&
    Number(wageRate) > 0 &&
    (isEdit
      ? Boolean(name.trim() && department)
      : mode === "existing"
      ? Boolean(labourerId)
      : Boolean(name.trim() && department));

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-0 sm:p-4">
      <div className="w-full sm:max-w-lg rounded-t-2xl sm:rounded-xl bg-white shadow-xl border border-slate-200 max-h-[92dvh] flex flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 sm:px-6 py-3.5 sm:py-4 shrink-0">
          <h2 className="text-base sm:text-lg font-semibold text-slate-900">
            {isEdit ? "Edit Labourer" : "Add Labourer"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 sm:py-5 space-y-4">
          <fieldset disabled={saving} className="space-y-4 disabled:opacity-60">
            {!isEdit && (
              <div className="grid grid-cols-2 rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setMode("new")}
                  className={`rounded-md py-1.5 text-xs font-medium transition ${
                    mode === "new"
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  New person
                </button>
                <button
                  type="button"
                  onClick={() => setMode("existing")}
                  className={`rounded-md py-1.5 text-xs font-medium transition ${
                    mode === "existing"
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Existing labourer
                </button>
              </div>
            )}

            {!isEdit && mode === "existing" ? (
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  Select Labourer <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={poolSearch}
                    onChange={(e) => setPoolSearch(e.target.value)}
                    placeholder="Search by name, phone, or department..."
                    className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <select
                  required
                  value={labourerId}
                  onChange={(e) => setLabourerId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="">
                    {poolLoading ? "Loading labourers..." : "Choose a labourer"}
                  </option>
                  {filteredPool.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.department_name || "No dept"})
                      {p.phone ? ` — ${p.phone}` : ""}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ravi Kumar"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Phone
                    </label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit number"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Department <span className="text-rose-500">*</span>
                    </label>
                    <select
                      required
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="">Select department</option>
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Wage Type
              </label>
              <div className="grid grid-cols-2 rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setWageType("daily")}
                  className={`rounded-md py-1.5 text-xs font-medium transition ${
                    wageType === "daily"
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Daily
                </button>
                <button
                  type="button"
                  onClick={() => setWageType("weekly")}
                  className={`rounded-md py-1.5 text-xs font-medium transition ${
                    wageType === "weekly"
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Weekly
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  {wageType === "weekly" ? "Per week (₹)" : "Per day (₹)"}{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  step="any"
                  value={wageRate}
                  onChange={(e) => setWageRate(e.target.value)}
                  placeholder="700"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              {wageType === "weekly" && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Working days per week
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="7"
                    value={workingDays}
                    onChange={(e) => setWorkingDays(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              )}
            </div>

            {perDayHint !== null && (
              <p className="text-xs font-medium text-indigo-600">
                = {inr(perDayHint)} per day
              </p>
            )}
          </fieldset>

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Saving..." : isEdit ? "Save changes" : "Add labourer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
