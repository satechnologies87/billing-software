import React, { useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import { Plus, Search, Users, IndianRupee, Wallet, AlertCircle } from "lucide-react";
import { useProjects } from "../../context/ProjectContext";
import { useToast } from "../../components/Toast";
import { useDepartments } from "../../hooks/useDepartments";
import { useWorkers } from "../../hooks/useWorkers";
import { useWorkerSummary } from "../../hooks/useWorkerSummary";
import { useWorkerLedger } from "../../hooks/useWorkerLedger";
import { usePayments } from "../../hooks/usePayments";
import { inr } from "../../utils/format";
import DepartmentTabs from "./components/DepartmentTabs";
import BalanceBadge from "./components/BalanceBadge";
import WorkerFormModal from "./components/WorkerFormModal";
import PayModal from "./components/PayModal";
import LedgerDrawer from "./components/LedgerDrawer";

const DEPT_COLORS = {
  Masonry: "bg-amber-50 text-amber-800 border-amber-200",
  Carpentry: "bg-orange-50 text-orange-800 border-orange-200",
  "Electrical & Plumbing": "bg-sky-50 text-sky-800 border-sky-200",
  Painting: "bg-purple-50 text-purple-800 border-purple-200",
  Other: "bg-slate-100 text-slate-700 border-slate-200",
};

export default function LabourersPage() {
  const { projectId } = useParams();
  const { projects, activeProject, reload: reloadProjects } = useProjects();
  const { showToast } = useToast();

  const project =
    projects.find((p) => String(p.id) === String(projectId)) || activeProject;

  const [selectedDept, setSelectedDept] = useState("");
  const [search, setSearch] = useState("");
  const [showRemoved, setShowRemoved] = useState(false);

  const { data: departments } = useDepartments();
  const {
    data: workers,
    loading,
    error,
    reload: reloadWorkers,
    add: addWorker,
    update: updateWorker,
    remove: removeWorker,
  } = useWorkers(projectId, {
    department: selectedDept,
    active: showRemoved ? "false" : "true",
  });
  const { data: summary, reload: reloadSummary } = useWorkerSummary(projectId);
  const { ledger, loading: ledgerLoading, error: ledgerError, load: loadLedger, clear: clearLedger } =
    useWorkerLedger(projectId);
  const { add: addPayment } = usePayments(projectId);

  const [formOpen, setFormOpen] = useState(false);
  const [editingWorker, setEditingWorker] = useState(null);
  const [payingWorker, setPayingWorker] = useState(null);
  const [ledgerOpen, setLedgerOpen] = useState(false);
  const [confirmRemoveId, setConfirmRemoveId] = useState(null);

  const filteredWorkers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return workers;
    return workers.filter(
      (w) =>
        w.labourer_name?.toLowerCase().includes(q) ||
        w.labourer_phone?.toLowerCase().includes(q)
    );
  }, [workers, search]);

  const selectedDeptName = useMemo(() => {
    if (!selectedDept) return "";
    return departments.find((d) => String(d.id) === String(selectedDept))?.name || "";
  }, [departments, selectedDept]);

  const handleSaveWorker = async (body) => {
    if (editingWorker) {
      await updateWorker(editingWorker.id, body);
      showToast("Labourer updated");
    } else {
      await addWorker(body);
      showToast("Labourer added");
    }
    reloadSummary();
    reloadProjects();
  };

  const handleRemove = async (id) => {
    try {
      await removeWorker(id);
      setConfirmRemoveId(null);
      showToast("Labourer removed (history kept)");
      reloadSummary();
      reloadProjects();
    } catch {
      showToast("Failed to remove labourer", "error");
    }
  };

  const handlePayment = async (body) => {
    await addPayment(body);
    showToast("Payment recorded");
    reloadWorkers();
    reloadSummary();
    reloadProjects();
  };

  const openLedger = (worker) => {
    setLedgerOpen(true);
    loadLedger(worker.id);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Labourers</h1>
          <p className="mt-0.5 sm:mt-1 text-xs sm:text-sm text-slate-500 truncate">
            {project ? project.name : "Site workers & wages"}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingWorker(null);
            setFormOpen(true);
          }}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          <span>Add labourer</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-medium text-slate-500 truncate">Workers</span>
            <Users className="h-4 w-4 sm:h-5 sm:w-5 text-indigo-600 shrink-0" />
          </div>
          <p className="mt-2 text-lg sm:text-2xl font-bold text-slate-900">
            {summary?.workers ?? 0}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-medium text-slate-500 truncate">Total earned</span>
            <IndianRupee className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-600 shrink-0" />
          </div>
          <p className="mt-2 text-lg sm:text-2xl font-bold text-slate-900 truncate">
            {inr(summary?.total_earned)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-medium text-slate-500 truncate">Total paid</span>
            <Wallet className="h-4 w-4 sm:h-5 sm:w-5 text-sky-600 shrink-0" />
          </div>
          <p className="mt-2 text-lg sm:text-2xl font-bold text-slate-900 truncate">
            {inr(summary?.total_paid)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-medium text-slate-500 truncate">Total due</span>
            <AlertCircle className="h-4 w-4 sm:h-5 sm:w-5 text-rose-600 shrink-0" />
          </div>
          <p className="mt-2 text-lg sm:text-2xl font-bold text-slate-900 truncate">
            {inr(summary?.total_due)}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <DepartmentTabs
          departments={departments}
          selected={selectedDept}
          onSelect={setSelectedDept}
          byDepartment={summary?.by_department}
          totalCount={summary?.workers}
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or phone..."
              className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={showRemoved}
              onChange={(e) => setShowRemoved(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span>Show removed</span>
          </label>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading labourers...
          </div>
        ) : filteredWorkers.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-medium text-slate-700">
              {selectedDeptName
                ? `No labourers in ${selectedDeptName}`
                : "No labourers yet. Add your first worker"}
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-slate-100">
              {filteredWorkers.map((w) => {
                const deptColor =
                  DEPT_COLORS[w.department_name] || DEPT_COLORS.Other;
                return (
                  <div key={w.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 truncate">
                          {w.labourer_name}
                        </p>
                        {w.labourer_phone && (
                          <p className="text-xs text-slate-500">{w.labourer_phone}</p>
                        )}
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium ${deptColor}`}
                          >
                            {w.department_name || "Other"}
                          </span>
                          <span className="text-xs text-slate-500">
                            {inr(w.wage_rate)} / {w.wage_type === "weekly" ? "week" : "day"}
                          </span>
                        </div>
                      </div>
                      <div className="shrink-0">
                        <BalanceBadge balance={w.balance} />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs">
                      <div>
                        <span className="text-slate-400 block">Earned</span>
                        <span className="font-semibold text-slate-900">
                          {inr(w.earned_total)}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Paid</span>
                        <span className="font-semibold text-slate-700">
                          {inr(w.paid_total)}
                        </span>
                      </div>
                    </div>

                    {confirmRemoveId === w.id ? (
                      <div className="flex items-center justify-between gap-2 rounded-lg bg-rose-50 px-3 py-1.5 text-xs">
                        <span className="text-rose-700 font-medium">
                          Remove? (History kept)
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleRemove(w.id)}
                            className="rounded bg-rose-600 px-2.5 py-1 font-medium text-white"
                          >
                            Yes
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmRemoveId(null)}
                            className="rounded border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-700"
                          >
                            No
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-4 gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPayingWorker(w)}
                          className="rounded-md bg-indigo-600 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
                        >
                          Pay
                        </button>
                        <button
                          type="button"
                          onClick={() => openLedger(w)}
                          className="rounded-md border border-slate-200 bg-white py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          Ledger
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingWorker(w);
                            setFormOpen(true);
                          }}
                          className="rounded-md border border-slate-200 bg-white py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          Edit
                        </button>
                        {w.is_active !== false ? (
                          <button
                            type="button"
                            onClick={() => setConfirmRemoveId(w.id)}
                            className="rounded-md border border-rose-200 bg-white py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                          >
                            Remove
                          </button>
                        ) : (
                          <span />
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Wage</th>
                    <th className="px-4 py-3 text-right">Earned</th>
                    <th className="px-4 py-3 text-right">Paid</th>
                    <th className="px-4 py-3">Balance</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredWorkers.map((w) => {
                    const deptColor =
                      DEPT_COLORS[w.department_name] || DEPT_COLORS.Other;
                    return (
                      <tr key={w.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <div className="font-medium text-slate-900">
                            {w.labourer_name}
                          </div>
                          {w.labourer_phone && (
                            <div className="text-xs text-slate-500">
                              {w.labourer_phone}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${deptColor}`}
                          >
                            {w.department_name || "Other"}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                          {inr(w.wage_rate)} /{" "}
                          {w.wage_type === "weekly" ? "week" : "day"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right font-medium text-slate-900">
                          {inr(w.earned_total)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right text-slate-700">
                          {inr(w.paid_total)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <BalanceBadge balance={w.balance} />
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right">
                          {confirmRemoveId === w.id ? (
                            <div className="inline-flex items-center gap-2 text-xs">
                              <span className="text-slate-600">
                                Remove? (History is kept)
                              </span>
                              <button
                                type="button"
                                onClick={() => handleRemove(w.id)}
                                className="rounded bg-rose-600 px-2 py-1 font-medium text-white hover:bg-rose-700"
                              >
                                Yes
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmRemoveId(null)}
                                className="rounded border border-slate-300 bg-white px-2 py-1 font-medium text-slate-700 hover:bg-slate-50"
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setPayingWorker(w)}
                                className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
                              >
                                Pay
                              </button>
                              <button
                                type="button"
                                onClick={() => openLedger(w)}
                                className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                              >
                                Ledger
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingWorker(w);
                                  setFormOpen(true);
                                }}
                                className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                              >
                                Edit
                              </button>
                              {w.is_active !== false && (
                                <button
                                  type="button"
                                  onClick={() => setConfirmRemoveId(w.id)}
                                  className="rounded-md border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                                >
                                  Remove
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <WorkerFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        worker={editingWorker}
        onSave={handleSaveWorker}
      />

      <PayModal
        isOpen={Boolean(payingWorker)}
        onClose={() => setPayingWorker(null)}
        worker={payingWorker}
        onSubmit={handlePayment}
      />

      <LedgerDrawer
        isOpen={ledgerOpen}
        onClose={() => {
          setLedgerOpen(false);
          clearLedger();
        }}
        ledger={ledger}
        loading={ledgerLoading}
        error={ledgerError}
      />
    </div>
  );
}
