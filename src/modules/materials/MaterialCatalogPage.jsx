import React, { useState, useMemo } from "react";
import {
  Plus,
  Search,
  Package,
  Tags,
  Scale,
  Pencil,
  Trash2,
} from "lucide-react";
import { useToast } from "../../components/Toast";
import ConfirmDialog from "../../components/ConfirmDialog";
import { useMaterialUnits } from "../../hooks/useMaterialUnits";
import { useMaterialCategories } from "../../hooks/useMaterialCategories";
import { useMaterialCatalog } from "../../hooks/useMaterialCatalog";
import { getApiError } from "../../services/adminApi";
import { inr } from "../../utils/format";
import { getCategoryBadgeClass } from "./constants";
import CategoryFilterTabs from "./components/CategoryFilterTabs";
import MaterialCatalogModal from "./components/MaterialCatalogModal";
import CategoryFormModal from "./components/CategoryFormModal";

export default function MaterialCatalogPage() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState("materials"); // "materials" | "categories" | "units"
  const [selectedCategory, setSelectedCategory] = useState("");
  const [search, setSearch] = useState("");

  const { data: units, loading: unitsLoading } = useMaterialUnits();
  const {
    data: categories,
    loading: catsLoading,
    error: catsError,
    add: addCategory,
    update: updateCategory,
    remove: removeCategory,
    archive: archiveCategory,
  } = useMaterialCategories();
  const {
    data: materials,
    loading: matsLoading,
    error: matsError,
    add: addMaterial,
    update: updateMaterial,
    remove: removeMaterial,
    archive: archiveMaterial,
  } = useMaterialCatalog(selectedCategory);

  // Modals
  const [matModalOpen, setMatModalOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState(null);
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  // Delete / Archive confirmation
  const [deleteTarget, setDeleteTarget] = useState(null); // { type: "material" | "category", item }
  const [archivePrompt, setArchivePrompt] = useState(null); // { type, item, reason }

  const filteredMaterials = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return materials;
    return materials.filter(
      (m) =>
        m.name?.toLowerCase().includes(q) ||
        m.category_name?.toLowerCase().includes(q) ||
        m.unit_short?.toLowerCase().includes(q)
    );
  }, [materials, search]);

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        c.name?.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q)
    );
  }, [categories, search]);

  const handleSaveMaterial = async (body) => {
    if (editingMaterial) {
      await updateMaterial(editingMaterial.id, body);
      showToast("Material updated");
    } else {
      await addMaterial(body);
      showToast("Material added to catalog");
    }
  };

  const handleSaveCategory = async (body) => {
    if (editingCategory) {
      await updateCategory(editingCategory.id, body);
      showToast("Category updated");
    } else {
      await addCategory(body);
      showToast("Category created");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const { type, item } = deleteTarget;
    setDeleteTarget(null);

    try {
      if (type === "material") {
        await removeMaterial(item.id);
        showToast(`"${item.name}" deleted`);
      } else {
        await removeCategory(item.id);
        showToast(`Category "${item.name}" deleted`);
      }
    } catch (err) {
      const msg = getApiError(err, "Cannot delete this item because it is in use.");
      // Offer one-click archive via PATCH { is_active: false }
      setArchivePrompt({ type, item, reason: msg });
    }
  };

  const handleConfirmArchive = async () => {
    if (!archivePrompt) return;
    const { type, item } = archivePrompt;
    setArchivePrompt(null);

    try {
      if (type === "material") {
        await archiveMaterial(item.id);
        showToast(`"${item.name}" archived`);
      } else {
        await archiveCategory(item.id);
        showToast(`Category "${item.name}" archived`);
      }
    } catch (err) {
      showToast(getApiError(err, "Failed to archive."), "error");
    }
  };

  const tabs = [
    { key: "materials", label: "Materials", icon: Package, count: materials.length },
    { key: "categories", label: "Categories", icon: Tags, count: categories.length },
    { key: "units", label: "Units", icon: Scale, count: units.length },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Material Catalog</h1>
          <p className="mt-0.5 sm:mt-1 text-xs sm:text-sm text-slate-500">
            Manage your reusable construction materials, categories, and measuring units
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          {activeTab === "categories" ? (
            <button
              type="button"
              onClick={() => {
                setEditingCategory(null);
                setCatModalOpen(true);
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              <span>Add Category</span>
            </button>
          ) : activeTab === "materials" ? (
            <button
              type="button"
              onClick={() => {
                setEditingMaterial(null);
                setMatModalOpen(true);
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              <span>Add Material</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200">
        <div className="flex items-center gap-5 sm:gap-6 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setActiveTab(tab.key);
                  setSearch("");
                }}
                className={`inline-flex items-center gap-2 border-b-2 pb-3 text-sm font-medium transition whitespace-nowrap ${
                  active
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    active
                      ? "bg-indigo-50 text-indigo-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: MATERIALS CATALOG */}
      {activeTab === "materials" && (
        <div className="space-y-4">
          <CategoryFilterTabs
            categories={categories}
            selected={selectedCategory}
            onSelect={setSelectedCategory}
          />

          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search materials by name or unit..."
              className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          {matsError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {matsError}
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            {matsLoading ? (
              <div className="p-12 text-center text-sm text-slate-500">
                Loading materials catalog...
              </div>
            ) : filteredMaterials.length === 0 ? (
              <div className="p-12 text-center">
                <Package className="mx-auto h-10 w-10 text-slate-300" />
                <h3 className="mt-3 text-sm font-semibold text-slate-800">
                  No materials in catalog yet
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Add items like OPC Cement 50kg, Red Brick, or 12mm Steel to quickly log them across projects.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEditingMaterial(null);
                    setMatModalOpen(true);
                  }}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add first material</span>
                </button>
              </div>
            ) : (
              <>
                {/* Mobile Card List */}
                <div className="md:hidden divide-y divide-slate-100">
                  {filteredMaterials.map((m) => (
                    <div key={m.id} className="p-4 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 truncate">
                            {m.name}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            <span
                              className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium ${getCategoryBadgeClass(m.category_name)}`}
                            >
                              {m.category_name}
                            </span>
                            <span className="inline-flex rounded bg-slate-100 px-2 py-0.5 text-[11px] font-mono font-medium text-slate-700">
                              {m.unit_short}
                            </span>
                          </div>
                        </div>
                        <span className="text-sm font-bold text-slate-900 shrink-0">
                          {inr(m.default_unit_price)}
                        </span>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingMaterial(m);
                            setMatModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget({ type: "material", item: m })}
                          className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                      <tr>
                        <th className="px-4 py-3">Material Name</th>
                        <th className="px-4 py-3">Category</th>
                        <th className="px-4 py-3">Unit</th>
                        <th className="px-4 py-3 text-right">Default Price</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredMaterials.map((m) => (
                        <tr key={m.id} className="hover:bg-slate-50">
                          <td className="px-4 py-3 font-medium text-slate-900">
                            {m.name}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${getCategoryBadgeClass(m.category_name)}`}
                            >
                              {m.category_name}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="inline-flex rounded bg-slate-100 px-2 py-0.5 text-xs font-mono font-medium text-slate-700">
                              {m.unit_short}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-slate-900">
                            {inr(m.default_unit_price)}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingMaterial(m);
                                  setMatModalOpen(true);
                                }}
                                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                              >
                                <Pencil className="h-3 w-3" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget({ type: "material", item: m })}
                                className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                              >
                                <Trash2 className="h-3 w-3" />
                                <span>Delete</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: CATEGORIES */}
      {activeTab === "categories" && (
        <div className="space-y-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search categories..."
              className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          {catsError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {catsError}
            </div>
          )}

          {catsLoading ? (
            <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
              Loading categories...
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
              No categories found.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredCategories.map((cat) => (
                <div
                  key={cat.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getCategoryBadgeClass(cat.name)}`}
                      >
                        {cat.name}
                      </span>
                    </div>
                    <p className="mt-3 text-sm text-slate-600">
                      {cat.description || "No description provided."}
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCategory(cat);
                        setCatModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Pencil className="h-3 w-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget({ type: "category", item: cat })}
                      className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: UNITS (Read-only lookup) */}
      {activeTab === "units" && (
        <div className="space-y-4">
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-3 text-xs text-indigo-800">
            Standard construction measuring units provided by the system (read-only). Use these when adding items to your Material Catalog.
          </div>

          {unitsLoading ? (
            <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
              Loading units...
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {units.map((u) => (
                <div
                  key={u.id}
                  className="rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4 shadow-sm flex items-center gap-3"
                >
                  <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-lg bg-indigo-50 font-mono text-xs sm:text-sm font-bold text-indigo-700">
                    {u.short_name}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
                      {u.name}
                    </p>
                    <p className="text-[11px] sm:text-xs text-slate-500">
                      Symbol: <span className="font-mono">{u.short_name}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      <MaterialCatalogModal
        isOpen={matModalOpen}
        onClose={() => setMatModalOpen(false)}
        material={editingMaterial}
        categories={categories}
        units={units}
        defaultCategoryId={selectedCategory}
        onSave={handleSaveMaterial}
      />

      <CategoryFormModal
        isOpen={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        category={editingCategory}
        onSave={handleSaveCategory}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.type === "category" ? "Category" : "Material"} "${deleteTarget?.item?.name}"?`}
        message={
          deleteTarget?.type === "category"
            ? "If any materials still reference this category, deletion will be blocked and you can archive it instead."
            : "If any project entries still reference this material, deletion will be blocked and you can archive it instead."
        }
        confirmText="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        isOpen={Boolean(archivePrompt)}
        title={`Archive "${archivePrompt?.item?.name}" instead?`}
        message={`${archivePrompt?.reason} Archiving hides it from active dropdowns while keeping all historical records intact.`}
        confirmText="Archive"
        isDestructive={false}
        onConfirm={handleConfirmArchive}
        onCancel={() => setArchivePrompt(null)}
      />
    </div>
  );
}
