import React, { useState, useEffect } from "react";
import { X, AlertTriangle } from "lucide-react";
import { getApiError } from "../../../services/adminApi";
import { inr, todayISO } from "../../../utils/format";

export default function PayModal({ isOpen, onClose, worker, onSubmit }) {
  const [amount, setAmount] = useState("");
  const [paidOn, setPaidOn] = useState(todayISO());
  const [mode, setMode] = useState("cash");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isOpen || !worker) return;
    const bal = Number(worker.balance) || 0;
    setAmount(bal > 0 ? String(bal) : "");
    setPaidOn(todayISO());
    setMode("cash");
    setNote("");
    setError(null);
  }, [isOpen, worker]);

  if (!isOpen || !worker) return null;

  const earned = Number(worker.earned_total) || 0;
  const paidSoFar = Number(worker.paid_total) || 0;
  const balance = Number(worker.balance) || 0;
  const numericAmount = Number(amount) || 0;
  const remaining = balance - numericAmount;
  const isAdvance = numericAmount > balance && numericAmount > 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (numericAmount <= 0) return;
    setSaving(true);
    setError(null);
    try {
      await onSubmit({
        assignment: worker.id,
        amount: numericAmount,
        paid_on: paidOn,
        mode,
        note: note.trim(),
      });
      onClose();
    } catch (err) {
      setError(getApiError(err, "Failed to record payment."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-0 sm:p-4">
      <div className="w-full sm:max-w-md rounded-t-2xl sm:rounded-xl bg-white shadow-xl border border-slate-200 max-h-[92dvh] flex flex-col overflow-hidden">
        <div className="flex items-start justify-between border-b border-slate-200 px-4 sm:px-6 py-3.5 sm:py-4 shrink-0">
          <div>
            <h2 className="text-base sm:text-lg font-semibold text-slate-900">
              Pay {worker.labourer_name}
            </h2>
            <p className="text-xs text-slate-500">{worker.department_name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 bg-slate-50 px-4 sm:px-6 py-3 border-b border-slate-200 text-center shrink-0">
          <div>
            <p className="text-[11px] text-slate-500">Earned</p>
            <p className="text-xs sm:text-sm font-semibold text-slate-900">{inr(earned)}</p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500">Paid so far</p>
            <p className="text-xs sm:text-sm font-semibold text-slate-900">{inr(paidSoFar)}</p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500">Balance due</p>
            <p className="text-xs sm:text-sm font-semibold text-rose-600">{inr(balance)}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 sm:py-5 space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-sm font-medium text-slate-700">
                Amount (₹) <span className="text-rose-500">*</span>
              </label>
              <div className="flex items-center gap-1.5">
                {balance > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setAmount(String(balance))}
                      className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 hover:bg-slate-200"
                    >
                      Full balance
                    </button>
                    <button
                      type="button"
                      onClick={() => setAmount(String(Math.round(balance / 2)))}
                      className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 hover:bg-slate-200"
                    >
                      Half
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setAmount("")}
                  className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 hover:bg-slate-200"
                >
                  Clear
                </button>
              </div>
            </div>
            <input
              type="number"
              required
              min="0.01"
              step="any"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            <p className="mt-1.5 text-xs text-slate-600">
              Remaining after this payment:{" "}
              <span className="font-semibold text-slate-900">{inr(remaining)}</span>
            </p>
          </div>

          {isAdvance && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-800">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
              <span>
                This is more than the balance due and will be recorded as an advance.
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Date
              </label>
              <input
                type="date"
                required
                value={paidOn}
                onChange={(e) => setPaidOn(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Mode
              </label>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="cash">Cash</option>
                <option value="upi">UPI</option>
                <option value="bank">Bank</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Note
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional note..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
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
              disabled={saving || numericAmount <= 0}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Recording..." : "Record payment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
