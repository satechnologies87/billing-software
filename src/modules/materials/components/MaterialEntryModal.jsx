import React, { useState, useEffect, useMemo } from "react";
import { X, Plus, Calculator } from "lucide-react";
import { getApiError } from "../../../services/adminApi";
import { ENTRY_STATUSES } from "../constants";
import { inrExact, todayISO } from "../../../utils/format";

export default function MaterialEntryModal({
  isOpen,
  onClose,
  entry = null,
  materials = [],
  categories = [],
  suppliers = [],
  defaultStatus = "delivered",
  onSave,
  onQuickAddMaterial,
  onQuickAddSupplier,
}) {
  const isEdit = Boolean(entry);

  const [categoryFilter, setCategoryFilter] = useState("");
  const [materialId, setMaterialId] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [date, setDate] = useState(todayISO());
  const [quantity, setQuantity] = useState("");
  const [unitPrice, setUnitPrice] = useState("");
  const [status, setStatus] = useState(defaultStatus);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (entry) {
      setCategoryFilter("");
      setMaterialId(entry.material ? String(entry.material) : "");
      setSupplierId(entry.supplier ? String(entry.supplier) : "");
      setDate(entry.date || todayISO());
      setQuantity(entry.quantity != null ? String(entry.quantity) : "");
      setUnitPrice(entry.unit_price != null ? String(entry.unit_price) : "");
      setStatus(entry.status || "delivered");
      setNote(entry.note || "");
    } else {
      setCategoryFilter("");
      setMaterialId("");
      setSupplierId("");
      setDate(todayISO());
      setQuantity("");
      setUnitPrice("");
      setStatus(defaultStatus || "delivered");
      setNote("");
    }
  }, [isOpen, entry, defaultStatus]);

  const filteredMaterials = useMemo(() => {
    if (!categoryFilter) return materials;
    return materials.filter((m) => String(m.category) === String(categoryFilter));
  }, [materials, categoryFilter]);

  const selectedMaterial = useMemo(
    () => materials.find((m) => String(m.id) === String(materialId)) || null,
    [materials, materialId]
  );

  const computedTotal = useMemo(() => {
    const q = Number(quantity);
    const p = Number(unitPrice);
    if (!Number.isFinite(q) || !Number.isFinite(p) || q <= 0 || p < 0) return 0;
    return q * p;
  }, [quantity, unitPrice]);

  if (!isOpen) return null;

  const handleSelectMaterial = (id) => {
    setMaterialId(id);
    const found = materials.find((m) => String(m.id) === String(id));
    if (found && !isEdit) {
      const defPrice = Number(found.default_unit_price);
      if (defPrice > 0) {
        setUnitPrice(String(found.default_unit_price));
      }
    }
  };

  const canSubmit =
    !saving &&
    Boolean(materialId) &&
    Boolean(date) &&
    Number(quantity) > 0 &&
    unitPrice !== "" &&
    Number(unitPrice) >= 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        material: Number(materialId),
        supplier: supplierId ? Number(supplierId) : null,
        date,
        quantity: Number(quantity).toFixed(2),
        unit_price: Number(unitPrice).toFixed(2),
        status,
        note: note.trim(),
      };
      await onSave(payload);
      onClose();
    } catch (err) {
      setError(getApiError(err, "Failed to save material entry."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-0 sm:p-4">
      <div className="w-full sm:max-w-xl rounded-t-2xl sm:rounded-xl bg-white shadow-xl border border-slate-200 max-h-[92dvh] flex flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 sm:px-6 py-3.5 sm:py-4 shrink-0">
          <div>
            <h2 className="text-base sm:text-lg font-semibold text-slate-900">
              {isEdit ? "Edit Material Entry" : "Add Material Entry"}
            </h2>
            <p className="text-xs text-slate-500">
              Record a purchase, delivery, or site usage
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 sm:py-5 space-y-4"
        >
          <fieldset disabled={saving} className="space-y-4 disabled:opacity-60">
            {/* Material selector with optional category filter and quick add */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-slate-700">
                  Material <span className="text-rose-500">*</span>
                </label>
                {onQuickAddMaterial && (
                  <button
                    type="button"
                    onClick={() => onQuickAddMaterial((created) => {
                      if (created?.id) {
                        setMaterialId(String(created.id));
                        if (Number(created.default_unit_price) > 0) {
                          setUnitPrice(String(created.default_unit_price));
                        }
                      }
                    })}
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>New material</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="">All categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>

                <select
                  required
                  value={materialId}
                  onChange={(e) => handleSelectMaterial(e.target.value)}
                  className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="">
                    {materials.length === 0
                      ? "No materials in catalog yet"
                      : "Select a material..."}
                  </option>
                  {filteredMaterials.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.unit_short}) — ₹{Number(m.default_unit_price || 0).toLocaleString("en-IN")}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Date & Supplier */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Date <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-sm font-medium text-slate-700">
                    Supplier
                  </label>
                  {onQuickAddSupplier && (
                    <button
                      type="button"
                      onClick={() => onQuickAddSupplier((created) => {
                        if (created?.id) setSupplierId(String(created.id));
                      })}
                      className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>New supplier</span>
                    </button>
                  )}
                </div>
                <select
                  value={supplierId}
                  onChange={(e) => setSupplierId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="">Direct / No supplier</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                      {s.phone ? ` (${s.phone})` : ""}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quantity & Unit Price */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Quantity {selectedMaterial?.unit_short ? `(${selectedMaterial.unit_short})` : ""}{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    required
                    min="0.01"
                    step="0.01"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="e.g. 50"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 pr-14 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                  {selectedMaterial?.unit_short && (
                    <span className="pointer-events-none absolute right-3 top-2 rounded bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-600">
                      {selectedMaterial.unit_short}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Unit Price (₹) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={unitPrice}
                  onChange={(e) => setUnitPrice(e.target.value)}
                  placeholder="480.00"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* Live total calculation preview */}
            <div className="flex items-center justify-between rounded-lg border border-indigo-100 bg-indigo-50/70 px-4 py-3">
              <div className="flex items-center gap-2 text-xs text-indigo-800">
                <Calculator className="h-4 w-4 text-indigo-600" />
                <span>
                  {quantity && unitPrice
                    ? `${Number(quantity)} ${selectedMaterial?.unit_short || "units"} × ₹${Number(unitPrice).toLocaleString("en-IN")}`
                    : "Total amount (auto-calculated)"}
                </span>
              </div>
              <span className="text-base font-bold text-indigo-900">
                {inrExact(computedTotal)}
              </span>
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Status
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {ENTRY_STATUSES.map((opt) => {
                  const active = status === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setStatus(opt.value)}
                      className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                        active
                          ? "border-indigo-600 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <span className={`h-2 w-2 rounded-full ${opt.dot}`} />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Note */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Note
              </label>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. For first-floor slab casting, Bill #104"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </fieldset>

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 sm:gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="w-full sm:w-auto rounded-lg border border-slate-300 bg-white px-4 py-2.5 sm:py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className="w-full sm:w-auto rounded-lg bg-indigo-600 px-4 py-2.5 sm:py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Saving..." : isEdit ? "Save changes" : "Add entry"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
