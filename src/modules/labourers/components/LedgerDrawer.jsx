import React, { useEffect } from "react";
import { X } from "lucide-react";
import { inr, formatDate } from "../../../utils/format";

export default function LedgerDrawer({ isOpen, onClose, ledger, loading, error }) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const entries = ledger?.entries || [];

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/50 transition-opacity"
      />

      <div className="relative z-10 flex h-full w-full sm:max-w-xl flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 sm:px-6 py-3.5 sm:py-4">
          <div className="min-w-0 pr-2">
            <h2 className="text-base sm:text-lg font-semibold text-slate-900 truncate">
              {typeof ledger?.worker === "string"
                ? ledger.worker
                : ledger?.worker?.labourer_name || "Worker Ledger"}
            </h2>
            {ledger?.worker?.department_name && (
              <p className="text-xs text-slate-500">{ledger.worker.department_name}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {ledger && (
          <div className="grid grid-cols-3 gap-2 border-b border-slate-200 bg-slate-50 px-4 sm:px-6 py-3 text-center">
            <div>
              <p className="text-[11px] text-slate-500">Earned</p>
              <p className="text-xs sm:text-sm font-semibold text-emerald-700">
                {inr(ledger.earned_total)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">Paid</p>
              <p className="text-xs sm:text-sm font-semibold text-rose-700">
                {inr(ledger.paid_total)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">Balance</p>
              <p className="text-xs sm:text-sm font-semibold text-slate-900">
                {inr(ledger.balance)}
              </p>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {loading ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Loading ledger...
            </div>
          ) : error ? (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          ) : entries.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              No ledger entries yet.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="px-3 py-2.5">Date</th>
                    <th className="px-3 py-2.5">Description</th>
                    <th className="px-3 py-2.5 text-right">Earned</th>
                    <th className="px-3 py-2.5 text-right">Paid</th>
                    <th className="px-3 py-2.5 text-right">Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {entries.map((entry, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="whitespace-nowrap px-3 py-2.5 text-slate-600">
                        {formatDate(entry.date)}
                      </td>
                      <td className="px-3 py-2.5 text-slate-800">
                        {entry.description}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-right font-medium text-emerald-700">
                        {Number(entry.earned) > 0 ? inr(entry.earned) : "—"}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-right font-medium text-rose-600">
                        {Number(entry.paid) > 0 ? inr(entry.paid) : "—"}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-right font-semibold text-slate-900">
                        {inr(entry.balance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
