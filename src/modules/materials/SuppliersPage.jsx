import React, { useState, useMemo } from "react";
import { Plus, Search, Store, Phone, MapPin, Pencil, Trash2 } from "lucide-react";
import { useToast } from "../../components/Toast";
import ConfirmDialog from "../../components/ConfirmDialog";
import { useSuppliers } from "../../hooks/useSuppliers";
import { getApiError } from "../../services/adminApi";
import SupplierFormModal from "./components/SupplierFormModal";

export default function SuppliersPage() {
  const { showToast } = useToast();
  const {
    data: suppliers,
    loading,
    error,
    add: addSupplier,
    update: updateSupplier,
    remove: removeSupplier,
  } = useSuppliers();

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return suppliers;
    return suppliers.filter(
      (s) =>
        s.name?.toLowerCase().includes(q) ||
        s.phone?.toLowerCase().includes(q) ||
        s.address?.toLowerCase().includes(q)
    );
  }, [suppliers, search]);

  const handleSave = async (body) => {
    if (editingSupplier) {
      await updateSupplier(editingSupplier.id, body);
      showToast("Supplier updated");
    } else {
      await addSupplier(body);
      showToast("Supplier added");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    try {
      await removeSupplier(target.id);
      showToast(`Supplier "${target.name}" deleted`);
    } catch (err) {
      showToast(getApiError(err, "Failed to delete supplier."), "error");
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Suppliers</h1>
          <p className="mt-0.5 sm:mt-1 text-xs sm:text-sm text-slate-500">
            Manage hardware stores, cement dealers, and material vendors across all projects
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingSupplier(null);
            setModalOpen(true);
          }}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          <span>Add Supplier</span>
        </button>
      </div>

      {/* Search & Count */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search suppliers by name, phone, or address..."
            className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <span className="text-xs font-medium text-slate-500">
          {filtered.length} {filtered.length === 1 ? "supplier" : "suppliers"}
        </span>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          Loading suppliers...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-sm">
          <Store className="mx-auto h-10 w-10 text-slate-300" />
          <h3 className="mt-3 text-sm font-semibold text-slate-800">
            {search ? "No matching suppliers" : "No suppliers added yet"}
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            {search
              ? "Try a different search term."
              : "Add your material vendors once and select them when logging site deliveries."}
          </p>
          {!search && (
            <button
              type="button"
              onClick={() => {
                setEditingSupplier(null);
                setModalOpen(true);
              }}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              <span>Add first supplier</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => (
            <div
              key={s.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between gap-4 hover:border-slate-300 transition"
            >
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700 font-semibold text-sm">
                    {(s.name || "S").charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-slate-900 truncate">
                      {s.name}
                    </h3>
                    <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 mt-0.5">
                      Active
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 text-sm text-slate-600">
                  <div className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    {s.phone ? (
                      <a
                        href={`tel:${s.phone}`}
                        className="hover:text-indigo-600 font-mono text-xs"
                      >
                        {s.phone}
                      </a>
                    ) : (
                      <span className="text-xs text-slate-400">No phone</span>
                    )}
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span className="text-xs leading-relaxed">
                      {s.address || (
                        <span className="text-slate-400">No address</span>
                      )}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setEditingSupplier(s);
                    setModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Pencil className="h-3 w-3" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(s)}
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

      <SupplierFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        supplier={editingSupplier}
        onSave={handleSave}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title={`Delete Supplier "${deleteTarget?.name}"?`}
        message="This removes the supplier from your directory. Any existing material entries linked to this supplier will remain intact with their supplier field cleared."
        confirmText="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
