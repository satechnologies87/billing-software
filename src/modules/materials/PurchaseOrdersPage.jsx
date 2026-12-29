import React, { useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import {
  Plus,
  Clock,
  CheckCircle2,
  Hammer,
  RotateCcw,
  ArrowRight,
} from "lucide-react";
import { useProjects } from "../../context/ProjectContext";
import { useToast } from "../../components/Toast";
import { useMaterialCategories } from "../../hooks/useMaterialCategories";
import { useMaterialUnits } from "../../hooks/useMaterialUnits";
import { useMaterialCatalog } from "../../hooks/useMaterialCatalog";
import { useSuppliers } from "../../hooks/useSuppliers";
import { useProjectMaterials } from "../../hooks/useProjectMaterials";
import { inr, formatDate, formatQty } from "../../utils/format";
import { getCategoryBadgeClass } from "./constants";
import MaterialStatusBadge from "./components/MaterialStatusBadge";
import MaterialEntryModal from "./components/MaterialEntryModal";
import MaterialCatalogModal from "./components/MaterialCatalogModal";
import SupplierFormModal from "./components/SupplierFormModal";

const STATUS_TABS = [
  { key: "ordered", label: "Pending Orders", icon: Clock, color: "text-amber-600" },
  { key: "delivered", label: "Delivered", icon: CheckCircle2, color: "text-emerald-600" },
  { key: "used", label: "Used on Site", icon: Hammer, color: "text-sky-600" },
  { key: "returned", label: "Returned", icon: RotateCcw, color: "text-rose-600" },
];

export default function PurchaseOrdersPage() {
  const { projectId } = useParams();
  const { projects, activeProject, reload: reloadProjects } = useProjects();
  const { showToast } = useToast();

  const project =
    projects.find((p) => String(p.id) === String(projectId)) || activeProject;

  const [activeStatus, setActiveStatus] = useState("ordered");
  const [modalOpen, setModalOpen] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [quickMaterialModal, setQuickMaterialModal] = useState({ open: false, cb: null });
  const [quickSupplierModal, setQuickSupplierModal] = useState({ open: false, cb: null });

  const { data: categories } = useMaterialCategories();
  const { data: units } = useMaterialUnits();
  const { data: catalog, add: addCatalogMaterial } = useMaterialCatalog();
  const { data: suppliers, add: addSupplier } = useSuppliers();

  // Fetch all project entries so status tab counters and totals are always live
  const {
    entries,
    loading,
    error,
    add: addEntry,
    update: updateEntry,
  } = useProjectMaterials(projectId);

  const grouped = useMemo(() => {
    const map = { ordered: [], delivered: [], used: [], returned: [] };
    entries.forEach((e) => {
      if (map[e.status]) map[e.status].push(e);
    });
    return map;
  }, [entries]);

  const currentList = grouped[activeStatus] || [];

  const handleTransition = async (entry, nextStatus, label) => {
    setBusyId(entry.id);
    try {
      await updateEntry(entry.id, { status: nextStatus });
      showToast(`Marked "${entry.material_name}" as ${label}`);
      reloadProjects();
    } catch {
      showToast("Failed to update status", "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateOrder = async (payload) => {
    await addEntry(payload);
    showToast("Material order recorded");
    reloadProjects();
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            Orders & Delivery Tracker
          </h1>
          <p className="mt-0.5 sm:mt-1 text-xs sm:text-sm text-slate-500 truncate">
            {project
              ? `${project.name} — track ordered items through delivery and site usage`
              : "Track material order lifecycle"}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>New Order</span>
        </button>
      </div>

      {/* Status Summary Cards (clickable tabs) */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {STATUS_TABS.map((tab) => {
          const Icon = tab.icon;
          const items = grouped[tab.key] || [];
          const total = items.reduce((s, e) => s + (Number(e.amount) || 0), 0);
          const isActive = activeStatus === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveStatus(tab.key)}
              className={`rounded-xl border p-4 sm:p-5 text-left shadow-sm transition min-w-0 ${
                isActive
                  ? "border-indigo-600 bg-indigo-50/40 ring-1 ring-indigo-600"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-medium text-slate-600 truncate">
                  {tab.label}
                </span>
                <Icon className={`h-4 w-4 sm:h-5 sm:w-5 shrink-0 ${tab.color}`} />
              </div>
              <div className="mt-2 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5">
                <span className="text-xl sm:text-2xl font-bold text-slate-900">
                  {items.length}
                </span>
                <span className="text-[11px] sm:text-xs font-semibold text-slate-600 truncate">
                  {inr(total)}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* List for active status */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading orders...
          </div>
        ) : currentList.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-medium text-slate-700">
              No entries in "{STATUS_TABS.find((t) => t.key === activeStatus)?.label}"
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {activeStatus === "ordered"
                ? "Create a new order to track incoming deliveries from your suppliers."
                : "Entries will appear here as you update their status."}
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-slate-100">
              {currentList.map((entry) => (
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
                      <div className="mt-1">
                        <MaterialStatusBadge status={entry.status} />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-600 bg-slate-50 rounded-lg px-3 py-2">
                    <span>Qty: <strong className="text-slate-900">{formatQty(entry.quantity, entry.unit_short)}</strong></span>
                    <span className="truncate ml-2">Supplier: <strong className="text-slate-900">{entry.supplier_name || "Direct"}</strong></span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    {entry.status === "ordered" && (
                      <button
                        type="button"
                        disabled={busyId === entry.id}
                        onClick={() =>
                          handleTransition(entry, "delivered", "Delivered")
                        }
                        className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        <span>Mark Delivered</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {entry.status === "delivered" && (
                      <div className="grid grid-cols-2 gap-2 w-full">
                        <button
                          type="button"
                          disabled={busyId === entry.id}
                          onClick={() =>
                            handleTransition(entry, "used", "Used on site")
                          }
                          className="inline-flex items-center justify-center rounded-lg bg-sky-600 px-3 py-2 text-xs font-medium text-white hover:bg-sky-700 disabled:opacity-50"
                        >
                          Mark Used
                        </button>
                        <button
                          type="button"
                          disabled={busyId === entry.id}
                          onClick={() =>
                            handleTransition(entry, "returned", "Returned")
                          }
                          className="rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                        >
                          Return
                        </button>
                      </div>
                    )}
                    {entry.status === "returned" && (
                      <button
                        type="button"
                        disabled={busyId === entry.id}
                        onClick={() =>
                          handleTransition(entry, "ordered", "Ordered")
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                      >
                        Re-order
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Material</th>
                    <th className="px-4 py-3">Supplier</th>
                    <th className="px-4 py-3 text-right">Quantity</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Quick Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {currentList.map((entry) => (
                    <tr key={entry.id} className="hover:bg-slate-50">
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
                      <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-slate-900">
                        {inr(entry.amount)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <MaterialStatusBadge status={entry.status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {entry.status === "ordered" && (
                            <button
                              type="button"
                              disabled={busyId === entry.id}
                              onClick={() =>
                                handleTransition(entry, "delivered", "Delivered")
                              }
                              className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-3 py-1 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                            >
                              <span>Mark Delivered</span>
                              <ArrowRight className="h-3 w-3" />
                            </button>
                          )}
                          {entry.status === "delivered" && (
                            <>
                              <button
                                type="button"
                                disabled={busyId === entry.id}
                                onClick={() =>
                                  handleTransition(entry, "used", "Used on site")
                                }
                                className="inline-flex items-center gap-1 rounded-md bg-sky-600 px-3 py-1 text-xs font-medium text-white hover:bg-sky-700 disabled:opacity-50"
                              >
                                <span>Mark Used</span>
                              </button>
                              <button
                                type="button"
                                disabled={busyId === entry.id}
                                onClick={() =>
                                  handleTransition(entry, "returned", "Returned")
                                }
                                className="rounded-md border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                              >
                                Return
                              </button>
                            </>
                          )}
                          {entry.status === "used" && (
                            <span className="text-xs text-slate-400">Completed</span>
                          )}
                          {entry.status === "returned" && (
                            <button
                              type="button"
                              disabled={busyId === entry.id}
                              onClick={() =>
                                handleTransition(entry, "ordered", "Ordered")
                              }
                              className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                            >
                              Re-order
                            </button>
                          )}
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

      <MaterialEntryModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        materials={catalog}
        categories={categories}
        suppliers={suppliers}
        defaultStatus="ordered"
        onSave={handleCreateOrder}
        onQuickAddMaterial={(cb) => setQuickMaterialModal({ open: true, cb })}
        onQuickAddSupplier={(cb) => setQuickSupplierModal({ open: true, cb })}
      />

      <MaterialCatalogModal
        isOpen={quickMaterialModal.open}
        onClose={(created) => {
          const cb = quickMaterialModal.cb;
          setQuickMaterialModal({ open: false, cb: null });
          if (created && cb) cb(created);
        }}
        categories={categories}
        units={units}
        onSave={async (body) => {
          const created = await addCatalogMaterial(body);
          showToast(`"${created.name}" added to catalog`);
          return created;
        }}
      />

      <SupplierFormModal
        isOpen={quickSupplierModal.open}
        onClose={(created) => {
          const cb = quickSupplierModal.cb;
          setQuickSupplierModal({ open: false, cb: null });
          if (created && cb) cb(created);
        }}
        onSave={async (body) => {
          const created = await addSupplier(body);
          showToast(`Supplier "${created.name}" added`);
          return created;
        }}
      />
    </div>
  );
}
