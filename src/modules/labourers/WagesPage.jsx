import React, { useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import { IndianRupee, Wallet, AlertCircle, ArrowUpDown } from "lucide-react";
import { useProjects } from "../../context/ProjectContext";
import { useToast } from "../../components/Toast";
import { useDepartments } from "../../hooks/useDepartments";
import { useWorkers } from "../../hooks/useWorkers";
import { useWorkerSummary } from "../../hooks/useWorkerSummary";
import { useWorkerLedger } from "../../hooks/useWorkerLedger";
import { usePayments } from "../../hooks/usePayments";
import { inr, formatDate } from "../../utils/format";
import DepartmentTabs from "./components/DepartmentTabs";
import BalanceBadge from "./components/BalanceBadge";
import PayModal from "./components/PayModal";
import LedgerDrawer from "./components/LedgerDrawer";

const MODE_LABELS = {
  cash: "Cash",
  upi: "UPI",
  bank: "Bank",
};

export default function WagesPage() {
  const { projectId } = useParams();
  const { projects, activeProject, reload: reloadProjects } = useProjects();
  const { showToast } = useToast();

  const project =
    projects.find((p) => String(p.id) === String(projectId)) || activeProject;

  const [selectedDept, setSelectedDept] = useState("");
  const [onlyDues, setOnlyDues] = useState(false);
  const [sortBy, setSortBy] = useState("balance"); // "balance" | "name"
  const [paymentWorkerFilter, setPaymentWorkerFilter] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const [payingWorker, setPayingWorker] = useState(null);
  const [ledgerOpen, setLedgerOpen] = useState(false);

  const { data: departments } = useDepartments();
  const {
    data: workers,
    loading: workersLoading,
    error: workersError,
    reload: reloadWorkers,
  } = useWorkers(projectId, { department: selectedDept, active: "true" });
  const { data: summary, reload: reloadSummary } = useWorkerSummary(projectId);
  const {
    ledger,
    loading: ledgerLoading,
    error: ledgerError,
    load: loadLedger,
    clear: clearLedger,
  } = useWorkerLedger(projectId);
  const {
    data: payments,
    loading: paymentsLoading,
    error: paymentsError,
    add: addPayment,
    remove: removePayment,
    reload: reloadPayments,
  } = usePayments(projectId, paymentWorkerFilter);

  const displayedWorkers = useMemo(() => {
    let list = [...workers];
    if (onlyDues) {
      list = list.filter((w) => Number(w.balance) > 0);
    }
    if (sortBy === "name") {
      list.sort((a, b) => (a.labourer_name || "").localeCompare(b.labourer_name || ""));
    } else {
      list.sort((a, b) => (Number(b.balance) || 0) - (Number(a.balance) || 0));
    }
    return list;
  }, [workers, onlyDues, sortBy]);

  const handlePayment = async (body) => {
    await addPayment(body);
    showToast("Payment recorded");
    reloadWorkers();
    reloadSummary();
    reloadPayments();
    reloadProjects();
  };

  const handleDeletePayment = async (id) => {
    try {
      await removePayment(id);
      setConfirmDeleteId(null);
      showToast("Payment deleted");
      reloadWorkers();
      reloadSummary();
      reloadProjects();
    } catch {
      showToast("Failed to delete payment", "error");
    }
  };

  const openLedger = (worker) => {
    setLedgerOpen(true);
    loadLedger(worker.id);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Wages & Payments</h1>
        <p className="mt-1 text-sm text-slate-500">
          {project ? project.name : "Worker balances and payment history"}
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Total earned</span>
            <IndianRupee className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {inr(summary?.total_earned)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Total paid</span>
            <Wallet className="h-5 w-5 text-sky-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {inr(summary?.total_paid)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Total due</span>
            <AlertCircle className="h-5 w-5 text-rose-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {inr(summary?.total_due)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Advances given</span>
            <IndianRupee className="h-5 w-5 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {inr(summary?.total_advance)}
          </p>
        </div>
      </div>

      {/* Section 1: Balances */}
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Balances</h2>

          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={onlyDues}
                onChange={(e) => setOnlyDues(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>Only show workers with dues</span>
            </label>

            <button
              type="button"
              onClick={() => setSortBy((s) => (s === "balance" ? "name" : "balance"))}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
              <span>Sort: {sortBy === "balance" ? "Highest due" : "Name"}</span>
            </button>
          </div>
        </div>

        <DepartmentTabs
          departments={departments}
          selected={selectedDept}
          onSelect={setSelectedDept}
          byDepartment={summary?.by_department}
          totalCount={summary?.workers}
        />

        {workersError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {workersError}
          </div>
        )}

        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          {workersLoading ? (
            <div className="p-12 text-center text-sm text-slate-500">
              Loading balances...
            </div>
          ) : displayedWorkers.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">
              No workers match the current filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Wage type</th>
                    <th className="px-4 py-3 text-right">Earned</th>
                    <th className="px-4 py-3 text-right">Paid</th>
                    <th className="px-4 py-3">Balance</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {displayedWorkers.map((w) => (
                    <tr key={w.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {w.labourer_name}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {w.department_name || "Other"}
                      </td>
                      <td className="px-4 py-3 capitalize text-slate-600">
                        {w.wage_type}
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
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPayingWorker(w)}
                            className="rounded-md bg-indigo-600 px-3 py-1 text-xs font-medium text-white hover:bg-indigo-700"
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
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Section 2: Payment History */}
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Payment history</h2>

          <select
            value={paymentWorkerFilter}
            onChange={(e) => setPaymentWorkerFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="">All workers</option>
            {workers.map((w) => (
              <option key={w.id} value={w.id}>
                {w.labourer_name}
              </option>
            ))}
          </select>
        </div>

        {paymentsError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {paymentsError}
          </div>
        )}

        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          {paymentsLoading ? (
            <div className="p-12 text-center text-sm text-slate-500">
              Loading payments...
            </div>
          ) : payments.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">
              No payments recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Worker</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                    <th className="px-4 py-3">Mode</th>
                    <th className="px-4 py-3">Note</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payments.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                        {formatDate(p.paid_on)}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {p.worker_name}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-slate-900">
                        {inr(p.amount)}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                          {MODE_LABELS[p.mode] || p.mode}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {p.note || "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        {confirmDeleteId === p.id ? (
                          <div className="inline-flex items-center gap-2 text-xs">
                            <span className="text-slate-600">Delete?</span>
                            <button
                              type="button"
                              onClick={() => handleDeletePayment(p.id)}
                              className="rounded bg-rose-600 px-2 py-1 font-medium text-white hover:bg-rose-700"
                            >
                              Yes
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded border border-slate-300 bg-white px-2 py-1 font-medium text-slate-700 hover:bg-slate-50"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(p.id)}
                            className="rounded-md border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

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
