import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import { getApiError } from "../../../services/adminApi";

export default function MaterialCatalogModal({
  isOpen,
  onClose,
  material = null,
  categories = [],
  units = [],
  defaultCategoryId = "",
  onSave,
}) {
  const isEdit = Boolean(material);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [unit, setUnit] = useState("");
  const [defaultUnitPrice, setDefaultUnitPrice] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (material) {
      setName(material.name || "");
      setCategory(material.category ? String(material.category) : "");
      setUnit(material.unit ? String(material.unit) : "");
      setDefaultUnitPrice(
        material.default_unit_price != null ? String(material.default_unit_price) : "0"
      );
    } else {
      setName("");
      setCategory(defaultCategoryId ? String(defaultCategoryId) : "");
      setUnit("");
      setDefaultUnitPrice("");
    }
  }, [isOpen, material, defaultCategoryId]);

  if (!isOpen) return null;

  const canSubmit = !saving && Boolean(name.trim() && category && unit);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const saved = await onSave({
        name: name.trim(),
        category: Number(category),
        unit: Number(unit),
        default_unit_price:
          defaultUnitPrice === "" ? "0.00" : Number(defaultUnitPrice).toFixed(2),
      });
      onClose(saved);
    } catch (err) {
      setError(getApiError(err, "Failed to save material."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-0 sm:p-4">
      <div className="w-full sm:max-w-lg rounded-t-2xl sm:rounded-xl bg-white shadow-xl border border-slate-200 max-h-[92dvh] flex flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 sm:px-6 py-3.5 sm:py-4 shrink-0">
          <h2 className="text-base sm:text-lg font-semibold text-slate-900">
            {isEdit ? "Edit Material" : "Add Material to Catalog"}
          </h2>
          <button
            type="button"
            onClick={() => onClose(null)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 sm:py-5 space-y-4">
          <fieldset disabled={saving} className="space-y-4 disabled:opacity-60">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Material Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. OPC Cement 50kg, Red Brick, 12mm TMT Bar"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Category <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="">Select category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Unit <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="">Select unit</option>
                  {units.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.short_name})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Default Unit Price (₹)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={defaultUnitPrice}
                onChange={(e) => setDefaultUnitPrice(e.target.value)}
                placeholder="480.00"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <p className="mt-1 text-xs text-slate-500">
                Pre-fills unit price automatically whenever you log this material on a project.
              </p>
            </div>
          </fieldset>

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={() => onClose(null)}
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
              {saving ? "Saving..." : isEdit ? "Save changes" : "Add material"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
