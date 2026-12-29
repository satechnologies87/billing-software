import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  Building2,
  MapPin,
  Phone,
  Users,
  Package,
  Pencil,
  Trash2,
  X,
  ArrowUpRight,
} from "lucide-react";
import { useProjects } from "../../context/ProjectContext";
import { useToast } from "../../components/Toast";
import ConfirmDialog from "../../components/ConfirmDialog";
import CreateProjectModal from "./CreateProjectModal";
import { getApiError } from "../../services/adminApi";
import { inr, formatDate } from "../../utils/format";

const STATUS_STYLES = {
  Active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  "On hold": "bg-amber-50 text-amber-800 border-amber-200",
  Completed: "bg-sky-50 text-sky-700 border-sky-200",
};

function EditProjectModal({ isOpen, onClose, project, onSave }) {
  const [form, setForm] = useState(() => ({
    name: project?.name || "",
    owner: project?.owner || "",
    contact: project?.contact || "",
    address: project?.address || "",
    mapLink: project?.mapLink || "",
    startDate: project?.startDate || "",
    endDate: project?.endDate || "",
    budget: project?.budget ?? "",
    status: project?.rawStatus || "active",
    notes: project?.notes || "",
  }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen || !project) return null;

  const setField = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await onSave(project.id, form);
      onClose();
    } catch (err) {
      setError(getApiError(err, "Failed to update project."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-0 sm:p-4">
      <div className="w-full sm:max-w-2xl rounded-t-2xl sm:rounded-xl bg-white shadow-xl border border-slate-200 max-h-[92dvh] flex flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 sm:px-6 py-3.5 sm:py-4 shrink-0">
          <h2 className="text-base sm:text-lg font-semibold text-slate-900">Edit Project</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 sm:py-5 space-y-4">
          <fieldset disabled={saving} className="space-y-4 disabled:opacity-60">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Project Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={setField("name")}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Owner Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.owner}
                  onChange={setField("owner")}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Owner Contact
                </label>
                <input
                  type="text"
                  value={form.contact}
                  onChange={setField("contact")}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={setField("status")}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="active">Active</option>
                  <option value="on_hold">On hold</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Estimated Budget (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={form.budget}
                  onChange={setField("budget")}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Google Maps Link
                </label>
                <input
                  type="url"
                  value={form.mapLink}
                  onChange={setField("mapLink")}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Site Address
              </label>
              <input
                type="text"
                value={form.address}
                onChange={setField("address")}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  value={form.startDate || ""}
                  onChange={setField("startDate")}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Expected Completion
                </label>
                <input
                  type="date"
                  value={form.endDate || ""}
                  onChange={setField("endDate")}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Notes
              </label>
              <textarea
                rows={3}
                value={form.notes}
                onChange={setField("notes")}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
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
              onClick={onClose}
              disabled={saving}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !form.name.trim() || !form.owner.trim()}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ProjectsPage() {
  const navigate = useNavigate();
  const {
    projects,
    activeProject,
    selectProject,
    updateProject,
    deleteProject,
    loading,
    error,
  } = useProjects();
  const { showToast } = useToast();

  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [creating, setCreating] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (statusFilter !== "All" && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.name?.toLowerCase().includes(q) ||
        p.owner?.toLowerCase().includes(q) ||
        p.address?.toLowerCase().includes(q)
      );
    });
  }, [projects, statusFilter, search]);

  const handleOpenModule = (project, path) => {
    selectProject(project.id);
    navigate(path);
  };

  const handleUpdate = async (id, form) => {
    await updateProject(id, form);
    showToast("Project updated");
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    try {
      await deleteProject(target.id);
      showToast(`Project "${target.name}" deleted`);
    } catch (err) {
      showToast(getApiError(err, "Failed to delete project."), "error");
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Projects</h1>
          <p className="mt-0.5 sm:mt-1 text-xs sm:text-sm text-slate-500">
            All construction sites, budgets, labourers, and material spend
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreating(true)}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          <span>Create Project</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {["All", "Active", "On hold", "Completed"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition whitespace-nowrap ${
                statusFilter === st
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          Loading projects...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-sm">
          <Building2 className="mx-auto h-10 w-10 text-slate-300" />
          <h3 className="mt-3 text-sm font-semibold text-slate-800">
            No projects found
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Create a project to begin managing site labourers and materials.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p) => {
            const pct =
              p.budget > 0 ? Math.min(100, Math.round((p.spent / p.budget) * 100)) : 0;
            const overBudget = p.budget > 0 && p.spent > p.budget;
            const isSelected = activeProject && String(activeProject.id) === String(p.id);

            return (
              <div
                key={p.id}
                className={`rounded-xl border bg-white p-5 shadow-sm flex flex-col justify-between gap-4 transition ${
                  isSelected ? "border-indigo-500 ring-1 ring-indigo-500" : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => handleOpenModule(p, "/app/home")}
                        className="text-left font-semibold text-slate-900 hover:text-indigo-600 flex items-center gap-1 group"
                      >
                        <span className="truncate">{p.name}</span>
                        <ArrowUpRight className="h-4 w-4 shrink-0 opacity-0 group-hover:opacity-100 transition" />
                      </button>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Owner: {p.owner || "—"}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                        STATUS_STYLES[p.status] || "bg-slate-100 text-slate-700 border-slate-200"
                      }`}
                    >
                      {p.status}
                    </span>
                  </div>

                  <div className="space-y-1 text-xs text-slate-600">
                    {p.address && (
                      <div className="flex items-start gap-1.5">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <span className="line-clamp-2">{p.address}</span>
                      </div>
                    )}
                    {p.contact && (
                      <div className="flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <span>{p.contact}</span>
                      </div>
                    )}
                    {(p.startDate || p.endDate) && (
                      <p className="text-slate-400">
                        {formatDate(p.startDate)} → {formatDate(p.endDate)}
                      </p>
                    )}
                  </div>

                  {/* Budget bar */}
                  <div className="pt-1">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-medium text-slate-700">
                        Spent: {inr(p.spent)}
                      </span>
                      <span className="text-slate-500">
                        Budget: {inr(p.budget)}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${overBudget ? "bg-rose-500" : "bg-indigo-600"}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                      <span>Wages: {inr(p.wageSpent)}</span>
                      <span>Materials: {inr(p.materialSpent)}</span>
                    </div>
                  </div>
                </div>

                {/* Quick module actions + Edit/Delete */}
                <div className="space-y-2.5 pt-3 border-t border-slate-100">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenModule(p, `/app/projects/${p.id}/materials`)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-medium text-teal-800 hover:bg-teal-100"
                    >
                      <Package className="h-3.5 w-3.5" />
                      <span>Materials</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenModule(p, `/app/projects/${p.id}/labourers`)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800 hover:bg-amber-100"
                    >
                      <Users className="h-3.5 w-3.5" />
                      <span>Labourers ({p.labourers || 0})</span>
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => handleOpenModule(p, "/app/home")}
                      className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
                    >
                      {isSelected ? "Active on Dashboard" : "Open Dashboard"}
                    </button>
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingProject(p)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                      >
                        <Pencil className="h-3 w-3" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(p)}
                        className="inline-flex items-center gap-1 rounded-md border border-rose-200 px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {creating && (
        <CreateProjectModal isOpen={creating} onClose={() => setCreating(false)} />
      )}

      {editingProject && (
        <EditProjectModal
          key={editingProject.id}
          isOpen={Boolean(editingProject)}
          onClose={() => setEditingProject(null)}
          project={editingProject}
          onSave={handleUpdate}
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title={`Delete Project "${deleteTarget?.name}"?`}
        message="This permanently removes the project along with its site material entries and worker assignments."
        confirmText="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
