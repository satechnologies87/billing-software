import React, { useState, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Plus,
  Search,
  IndianRupee,
  Package,
  Layers,
  TrendingUp,
  RotateCcw,
  BookOpen,
  Calendar,
  Pencil,
  Trash2,
} from "lucide-react";
import { useProjects } from "../../context/ProjectContext";
import { useToast } from "../../components/Toast";
import { useMaterialCategories } from "../../hooks/useMaterialCategories";
import { useMaterialUnits } from "../../hooks/useMaterialUnits";
import { useMaterialCatalog } from "../../hooks/useMaterialCatalog";
import { useSuppliers } from "../../hooks/useSuppliers";
import { useProjectMaterials } from "../../hooks/useProjectMaterials";
import { inr, formatDate, formatQty, todayISO } from "../../utils/format";
import {
  ENTRY_STATUSES,
  getCategoryBadgeClass,
  getCategoryBarClass,
} from "./constants";
import CategoryFilterTabs from "./components/CategoryFilterTabs";
import MaterialStatusBadge from "./components/MaterialStatusBadge";
import MaterialEntryModal from "./components/MaterialEntryModal";
import MaterialCatalogModal from "./components/MaterialCatalogModal";
import SupplierFormModal from "./components/SupplierFormModal";

const EMPTY_FILTERS = {
  category: "",
  material: "",
  status: "",
  date: "",
  from: "",
  to: "",
};

export default function MaterialsPage() {
  const { projectId } = useParams();
  const { projects, activeProject, reload: reloadProjects } = useProjects();
  const { showToast } = useToast();

  const project =
    projects.find((p) => String(p.id) === String(projectId)) || activeProject;

  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [search, setSearch] = useState("");
  const [dateMode, setDateMode] = useState("range"); // "range" | "exact"
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [updatingStatusId, setUpdatingStatusId] = useState(null);

  // Modals
  const [entryModalOpen, setEntryModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [quickMaterialModal, setQuickMaterialModal] = useState({ open: false, cb: null });
  const [quickSupplierModal, setQuickSupplierModal] = useState({ open: false, cb: null });

  const { data: categories } = useMaterialCategories();
  const { data: units } = useMaterialUnits();
  const {
    data: catalog,
    add: addCatalogMaterial,
  } = useMaterialCatalog();
  const {
    data: suppliers,
    add: addSupplier,
  } = useSuppliers();

  const {
    entries,
    summary,
    loading,
    error,
    add: addEntry,
    update: updateEntry,
    remove: removeEntry,
  } = useProjectMaterials(projectId, filters);

  const hasActiveFilters = useMemo(
    () =>
      Boolean(
        filters.category ||
          filters.material ||
          filters.status ||
          filters.date ||
          filters.from ||
          filters.to ||
          search.trim()
      ),
    [filters, search]
  );

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (e) =>
        e.material_name?.toLowerCase().includes(q) ||
        e.category_name?.toLowerCase().includes(q) ||
        e.supplier_name?.toLowerCase().includes(q) ||
        e.note?.toLowerCase().includes(q)
    );
  }, [entries, search]);

  const topCategory = summary?.by_category?.[0] || null;

  const setFilter = (key, value) => {
    setFilters((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "date" && value) {
        next.from = "";
        next.to = "";
      }
      if ((key === "from" || key === "to") && value) {
        next.date = "";
      }
      return next;
    });
  };

  const applyDatePreset = (preset) => {
    const today = todayISO();
    if (preset === "today") {
      setDateMode("exact");
      setFilters((prev) => ({ ...prev, date: today, from: "", to: "" }));
    } else if (preset === "week") {
      const d = new Date();
      d.setDate(d.getDate() - 6);
      const from = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      setDateMode("range");
      setFilters((prev) => ({ ...prev, date: "", from, to: today }));
    } else if (preset === "month") {
      const d = new Date();
      const from = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
      setDateMode("range");
      setFilters((prev) => ({ ...prev, date: "", from, to: today }));
    } else {
      setFilters((prev) => ({ ...prev, date: "", from: "", to: "" }));
    }
  };

  const clearAllFilters = () => {
    setFilters(EMPTY_FILTERS);
    setSearch("");
  };

  const handleSaveEntry = async (payload) => {
    if (editingEntry) {
      await updateEntry(editingEntry.id, payload);
      showToast("Material entry updated");
    } else {
      await addEntry(payload);
      showToast("Material entry added");
    }
    reloadProjects();
  };

  const handleDeleteEntry = async (id) => {
    try {
      await removeEntry(id);
      setConfirmDeleteId(null);
      showToast("Material entry deleted");
      reloadProjects();
    } catch {
      showToast("Failed to delete entry", "error");
    }
  };

  const handleInlineStatusChange = async (entry, newStatus) => {
    if (entry.status === newStatus) return;
    setUpdatingStatusId(entry.id);
    try {
      await updateEntry(entry.id, { status: newStatus });
      showToast(`Status updated to ${newStatus}`);
      reloadProjects();
    } catch {
      showToast("Failed to update status", "error");
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const handleQuickCreateMaterial = async (body) => {
    const created = await addCatalogMaterial(body);
    showToast(`"${created.name}" added to catalog`);
    return created;
  };

  const handleQuickCreateSupplier = async (body) => {
    const created = await addSupplier(body);
    showToast(`Supplier "${created.name}" added`);
    return created;
  };

  const filterByCategoryName = (catName) => {
    const found = categories.find((c) => c.name === catName);
    if (found) {
      setFilter(
        "category",
        String(filters.category) === String(found.id) ? "" : String(found.id)
      );
    }
  };

  const filterByMaterialName = (matName) => {
    const found = catalog.find((m) => m.name === matName);
    if (found) {
      setFilter(
        "material",
        String(filters.material) === String(found.id) ? "" : String(found.id)
      );
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Materials</h1>
          <p className="mt-0.5 sm:mt-1 text-xs sm:text-sm text-slate-500 truncate">
            {project
              ? `${project.name} — purchases, deliveries & site usage`
              : "Project material log & cost summary"}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 w-full sm:w-auto">
          <Link
            to="/app/materials/catalog"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 sm:px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 shadow-xs hover:bg-slate-50"
          >
            <BookOpen className="h-4 w-4 text-indigo-600 shrink-0" />
            <span className="truncate">Catalog</span>
          </Link>

          <button
            type="button"
            onClick={() => {
              setEditingEntry(null);
              setEntryModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span>Add Entry</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-medium text-slate-500 truncate">
              {hasActiveFilters ? "Filtered Spend" : "Total Spend"}
            </span>
            <IndianRupee className="h-4 w-4 sm:h-5 sm:w-5 text-indigo-600 shrink-0" />
          </div>
          <p className="mt-2 text-lg sm:text-2xl font-bold text-slate-900 truncate">
            {inr(summary?.total_amount)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-medium text-slate-500 truncate">Total Entries</span>
            <Package className="h-4 w-4 sm:h-5 sm:w-5 text-teal-600 shrink-0" />
          </div>
          <p className="mt-2 text-lg sm:text-2xl font-bold text-slate-900">
            {summary?.entries ?? 0}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-medium text-slate-500 truncate">Top Category</span>
            <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5 text-amber-600 shrink-0" />
          </div>
          <p className="mt-2 text-base sm:text-lg font-bold text-slate-900 truncate">
            {topCategory ? topCategory.categoryName : "—"}
          </p>
          {topCategory && (
            <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 truncate">
              {inr(topCategory.total)}
            </p>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-medium text-slate-500 truncate">Materials</span>
            <Layers className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-600 shrink-0" />
          </div>
          <p className="mt-2 text-lg sm:text-2xl font-bold text-slate-900">
            {summary?.by_material?.length ?? 0}
          </p>
        </div>
      </div>

      {/* Category & Material Spend Breakdown (shown when there is data) */}
      {summary?.entries > 0 && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Spend by Category */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Spend by Category
                </h2>
                <p className="text-xs text-slate-500">
                  Click a category to filter the log below
                </p>
              </div>
              <span className="text-xs font-medium text-slate-500">
                {summary.by_category.length}{" "}
                {summary.by_category.length === 1 ? "category" : "categories"}
              </span>
            </div>

            <div className="space-y-3">
              {summary.by_category.map((row) => {
                const pct =
                  summary.total_amount > 0
                    ? Math.round((row.total / summary.total_amount) * 100)
                    : 0;
                return (
                  <button
                    key={row.categoryName}
                    type="button"
                    onClick={() => filterByCategoryName(row.categoryName)}
                    className="w-full text-left group rounded-lg p-1.5 -mx-1.5 hover:bg-slate-50 transition"
                  >
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-medium text-slate-800 group-hover:text-indigo-600">
                        {row.categoryName}
                      </span>
                      <span className="font-semibold text-slate-900">
                        {inr(row.total)}{" "}
                        <span className="font-normal text-slate-400">({pct}%)</span>
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all ${getCategoryBarClass(row.categoryName)}`}
                        style={{ width: `${Math.max(pct, 3)}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Top Materials */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Breakdown by Material
                </h2>
                <p className="text-xs text-slate-500">
                  Total quantity and cost per material
                </p>
              </div>
              <span className="text-xs font-medium text-slate-500">
                Top {Math.min(summary.by_material.length, 6)}
              </span>
            </div>

            <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto pr-1">
              {summary.by_material.slice(0, 8).map((row) => (
                <button
                  key={`${row.materialName}-${row.unitShort}`}
                  type="button"
                  onClick={() => filterByMaterialName(row.materialName)}
                  className="flex w-full items-center justify-between py-2.5 text-left hover:bg-slate-50 rounded-md px-1.5 -mx-1.5 transition"
                >
                  <div className="min-w-0 pr-3">
                    <p className="text-sm font-medium text-slate-800 truncate">
                      {row.materialName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatQty(row.totalQty, row.unitShort)}
                    </p>
                  </div>
                  <span className="whitespace-nowrap text-sm font-semibold text-slate-900">
                    {inr(row.totalAmount)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Filters Section */}
      <div className="space-y-3">
        <CategoryFilterTabs
          categories={categories}
          selected={filters.category}
          onSelect={(val) => setFilter("category", val)}
        />

        <div className="rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4 shadow-sm space-y-3">
          <div className="grid grid-cols-1 gap-2.5 sm:gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {/* Search */}
            <div className="relative sm:col-span-2">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search material, supplier, or note..."
                className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            {/* Material filter */}
            <select
              value={filters.material}
              onChange={(e) => setFilter("material", e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="">All materials</option>
              {catalog.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>

            {/* Status filter */}
            <select
              value={filters.status}
              onChange={(e) => setFilter("status", e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="">All statuses</option>
              {ENTRY_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>

            {/* Date mode switcher */}
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 sm:col-span-2 lg:col-span-1">
              <button
                type="button"
                onClick={() => {
                  setDateMode("range");
                  setFilter("date", "");
                }}
                className={`flex-1 rounded-md py-1.5 text-xs font-medium transition ${
                  dateMode === "range"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Range
              </button>
              <button
                type="button"
                onClick={() => {
                  setDateMode("exact");
                  setFilters((p) => ({ ...p, from: "", to: "" }));
                }}
                className={`flex-1 rounded-md py-1.5 text-xs font-medium transition ${
                  dateMode === "exact"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Exact Date
              </button>
            </div>
          </div>

          {/* Date inputs & quick presets */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5 pt-2 border-t border-slate-100">
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-slate-400 shrink-0 hidden sm:block" />
                {dateMode === "exact" ? (
                  <input
                    type="date"
                    value={filters.date}
                    onChange={(e) => setFilter("date", e.target.value)}
                    className="w-full sm:w-auto rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
                  />
                ) : (
                  <div className="grid grid-cols-[1fr_auto_1fr] sm:flex items-center gap-1.5 w-full sm:w-auto">
                    <input
                      type="date"
                      value={filters.from}
                      onChange={(e) => setFilter("from", e.target.value)}
                      aria-label="From date"
                      className="w-full sm:w-auto min-w-0 rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
                    />
                    <span className="text-xs text-slate-400 text-center">to</span>
                    <input
                      type="date"
                      value={filters.to}
                      onChange={(e) => setFilter("to", e.target.value)}
                      aria-label="To date"
                      className="w-full sm:w-auto min-w-0 rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  ["today", "Today"],
                  ["week", "Last 7d"],
                  ["month", "This Month"],
                ].map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => applyDatePreset(key)}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Clear filters</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Entries Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading material entries...
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="p-12 text-center">
            <Package className="mx-auto h-10 w-10 text-slate-300" />
            <h3 className="mt-3 text-sm font-semibold text-slate-800">
              {hasActiveFilters
                ? "No material entries match your filters"
                : "No material entries recorded yet"}
            </h3>
            <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
              {hasActiveFilters
                ? "Try adjusting or clearing your filters to see more entries."
                : "Start logging cement, bricks, wires, or other site materials to track costs automatically."}
            </p>
            <div className="mt-4 flex items-center justify-center gap-3">
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Clear filters
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setEditingEntry(null);
                    setEntryModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add first entry</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Mobile Card List (< md) */}
            <div className="md:hidden divide-y divide-slate-100">
              {filteredEntries.map((entry) => (
                <div key={entry.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 truncate">
                        {entry.material_name}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium ${getCategoryBadgeClass(entry.category_name)}`}
                        >
                          {entry.category_name}
                        </span>
                        <span className="text-xs text-slate-400">
                          {formatDate(entry.date)}
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-base font-bold text-slate-900">
                        {inr(entry.amount)}
                      </p>
                      <div className="relative inline-block mt-1">
                        <MaterialStatusBadge status={entry.status} />
                        <select
                          aria-label={`Status for ${entry.material_name}`}
                          value={entry.status}
                          disabled={updatingStatusId === entry.id}
                          onChange={(e) =>
                            handleInlineStatusChange(entry, e.target.value)
                          }
                          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                        >
                          {ENTRY_STATUSES.map((s) => (
                            <option key={s.value} value={s.value}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs">
                    <div>
                      <span className="text-slate-400 block">Qty × Rate</span>
                      <span className="font-medium text-slate-800">
                        {formatQty(entry.quantity, entry.unit_short)} × {inr(entry.unit_price)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Supplier</span>
                      <span className="font-medium text-slate-800 truncate block">
                        {entry.supplier_name || "Direct"}
                      </span>
                    </div>
                  </div>

                  {entry.note && (
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Note: {entry.note}
                    </p>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-1">
                    {confirmDeleteId === entry.id ? (
                      <div className="flex items-center gap-2 text-xs w-full justify-between bg-rose-50 rounded-lg px-3 py-1.5">
                        <span className="font-medium text-rose-700">Delete this entry?</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDeleteEntry(entry.id)}
                            className="rounded bg-rose-600 px-2.5 py-1 font-medium text-white"
                          >
                            Yes
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-700"
                          >
                            No
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingEntry(entry);
                            setEntryModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(entry.id)}
                          className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Tablet & Desktop Table (md+) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Material</th>
                    <th className="px-4 py-3">Supplier</th>
                    <th className="px-4 py-3 text-right">Quantity</th>
                    <th className="px-4 py-3 text-right">Unit Price</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 hidden xl:table-cell">Note</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredEntries.map((entry) => (
                    <tr key={entry.id} className="hover:bg-slate-50/80">
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                        {formatDate(entry.date)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900">
                          {entry.material_name}
                        </div>
                        <span
                          className={`mt-1 inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium ${getCategoryBadgeClass(entry.category_name)}`}
                        >
                          {entry.category_name}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {entry.supplier_name || (
                          <span className="text-slate-400">Direct</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-medium text-slate-800">
                        {formatQty(entry.quantity, entry.unit_short)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right text-slate-600">
                        {inr(entry.unit_price)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-slate-900">
                        {inr(entry.amount)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="relative inline-block">
                          <MaterialStatusBadge status={entry.status} />
                          <select
                            aria-label={`Status for ${entry.material_name}`}
                            value={entry.status}
                            disabled={updatingStatusId === entry.id}
                            onChange={(e) =>
                              handleInlineStatusChange(entry, e.target.value)
                            }
                            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                            title="Click to change status"
                          >
                            {ENTRY_STATUSES.map((s) => (
                              <option key={s.value} value={s.value}>
                                {s.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="hidden xl:table-cell px-4 py-3 text-xs text-slate-500 max-w-[180px] truncate" title={entry.note || ""}>
                        {entry.note || "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        {confirmDeleteId === entry.id ? (
                          <div className="inline-flex items-center gap-1.5 text-xs">
                            <span className="text-slate-600">Delete?</span>
                            <button
                              type="button"
                              onClick={() => handleDeleteEntry(entry.id)}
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
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingEntry(entry);
                                setEntryModalOpen(true);
                              }}
                              title="Edit entry"
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                            >
                              <Pencil className="h-3 w-3" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(entry.id)}
                              title="Delete entry"
                              className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>Delete</span>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Add / Edit Entry Modal */}
      <MaterialEntryModal
        isOpen={entryModalOpen}
        onClose={() => setEntryModalOpen(false)}
        entry={editingEntry}
        materials={catalog}
        categories={categories}
        suppliers={suppliers}
        onSave={handleSaveEntry}
        onQuickAddMaterial={(cb) => setQuickMaterialModal({ open: true, cb })}
        onQuickAddSupplier={(cb) => setQuickSupplierModal({ open: true, cb })}
      />

      {/* Quick Add Material Modal */}
      <MaterialCatalogModal
        isOpen={quickMaterialModal.open}
        onClose={(created) => {
          const cb = quickMaterialModal.cb;
          setQuickMaterialModal({ open: false, cb: null });
          if (created && cb) cb(created);
        }}
        categories={categories}
        units={units}
        onSave={handleQuickCreateMaterial}
      />

      {/* Quick Add Supplier Modal */}
      <SupplierFormModal
        isOpen={quickSupplierModal.open}
        onClose={(created) => {
          const cb = quickSupplierModal.cb;
          setQuickSupplierModal({ open: false, cb: null });
          if (created && cb) cb(created);
        }}
        onSave={handleQuickCreateSupplier}
      />
    </div>
  );
}
