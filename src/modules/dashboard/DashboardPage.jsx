import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Building2,
  Users,
  IndianRupee,
  FolderKanban,
  MapPin,
  Phone,
  ExternalLink,
  AlertCircle,
  RefreshCw,
  Package,
  Clock,
  CalendarCheck,
  Wallet,
  ArrowRight,
} from "lucide-react";
import { useProjects } from "../../context/ProjectContext";
import ProjectSwitcher from "../../components/ProjectSwitcher";
import CreateProjectModal from "../projects/CreateProjectModal";
import { adminApi } from "../../services/adminApi";
import { getCategoryBarClass } from "../materials/constants";
import { formatQty } from "../../utils/format";

const formatINR = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

export default function DashboardPage() {
  const { projects, activeProject, selectProject, reload, loading, error } = useProjects();
  const [creating, setCreating] = useState(false);

  const [materialSummary, setMaterialSummary] = useState(null);
  const [workerSummary, setWorkerSummary] = useState(null);
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);
  const [metricsLoading, setMetricsLoading] = useState(false);

  useEffect(() => {
    if (!activeProject?.id) {
      setMaterialSummary(null);
      setWorkerSummary(null);
      setPendingOrdersCount(0);
      return;
    }

    let cancelled = false;
    setMetricsLoading(true);
    Promise.all([
      adminApi.getProjectMaterialSummary(activeProject.id).catch(() => null),
      adminApi.getWorkerSummary(activeProject.id).catch(() => null),
      adminApi
        .getProjectMaterials(activeProject.id, { status: "ordered" })
        .then((list) => list?.length || 0)
        .catch(() => 0),
    ])
      .then(([matSum, workSum, orderedCount]) => {
        if (!cancelled) {
          setMaterialSummary(matSum);
          setWorkerSummary(workSum);
          setPendingOrdersCount(orderedCount);
        }
      })
      .finally(() => {
        if (!cancelled) setMetricsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeProject?.id]);

  const totalProjects = projects.length;
  const activeCount = projects.filter((p) => p.status === "Active").length;
  const totalLabourers = projects.reduce((sum, p) => sum + (p.labourers || 0), 0);
  const totalSpent = projects.reduce((sum, p) => sum + (p.spent || 0), 0);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 truncate">
            {activeProject ? activeProject.name : "Dashboard"}
          </h1>
          <p className="mt-0.5 sm:mt-1 text-xs sm:text-sm text-slate-500 truncate">
            {activeProject
              ? activeProject.address || "Project overview & live site metrics"
              : "Overview of all construction projects"}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
          <ProjectSwitcher onCreateProject={() => setCreating(true)} />
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            <span>Create Project</span>
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={reload}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-rose-700 border border-rose-200 hover:bg-rose-100"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500 shadow-sm">
          Loading projects...
        </div>
      ) : !activeProject ? (
        /* All Projects Overview */
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-medium text-slate-500 truncate">Total Projects</span>
                <FolderKanban className="h-4 w-4 sm:h-5 sm:w-5 text-indigo-600 shrink-0" />
              </div>
              <p className="mt-2 text-lg sm:text-2xl font-bold text-slate-900">{totalProjects}</p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-medium text-slate-500 truncate">Active Projects</span>
                <Building2 className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-600 shrink-0" />
              </div>
              <p className="mt-2 text-lg sm:text-2xl font-bold text-slate-900">{activeCount}</p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-medium text-slate-500 truncate">Labourers</span>
                <Users className="h-4 w-4 sm:h-5 sm:w-5 text-amber-600 shrink-0" />
              </div>
              <p className="mt-2 text-lg sm:text-2xl font-bold text-slate-900">{totalLabourers}</p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-medium text-slate-500 truncate">Total Spent</span>
                <IndianRupee className="h-4 w-4 sm:h-5 sm:w-5 text-indigo-600 shrink-0" />
              </div>
              <p className="mt-2 text-lg sm:text-2xl font-bold text-slate-900 truncate">{formatINR(totalSpent)}</p>
            </div>
          </div>

          {projects.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-sm">
              <Building2 className="mx-auto h-10 w-10 text-slate-400" />
              <h2 className="mt-3 text-base font-semibold text-slate-900">No projects yet</h2>
              <p className="mt-1 text-sm text-slate-500">
                Create your first construction project to start tracking labourers and materials.
              </p>
              <button
                type="button"
                onClick={() => setCreating(true)}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
                <span>Create Project</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => {
                const pct =
                  project.budget > 0
                    ? Math.min(100, Math.round((project.spent / project.budget) * 100))
                    : 0;
                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => selectProject(project.id)}
                    className="rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-indigo-300 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-slate-900 truncate">{project.name}</h3>
                      <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                        {project.status || "Active"}
                      </span>
                    </div>

                    <p className="mt-1 truncate text-xs text-slate-500">
                      {project.address || "No address provided"}
                    </p>

                    <div className="mt-4">
                      <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
                        <span>Spent: {formatINR(project.spent)}</span>
                        <span>Budget: {formatINR(project.budget)}</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-indigo-600"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                        <span>Wages: {formatINR(project.wageSpent)}</span>
                        <span>Materials: {formatINR(project.materialSpent)}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </>
      ) : (
        /* Selected Project View */
        <>
          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Link
              to={`/app/projects/${activeProject.id}/materials`}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-xs hover:border-teal-300 hover:bg-teal-50/40 transition"
            >
              <span className="flex items-center gap-2">
                <Package className="h-4 w-4 text-teal-600" />
                <span>Materials</span>
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Link>

            <Link
              to={`/app/projects/${activeProject.id}/purchase-orders`}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-xs hover:border-indigo-300 hover:bg-indigo-50/40 transition"
            >
              <span className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-amber-600" />
                <span>Orders</span>
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Link>

            <Link
              to={`/app/projects/${activeProject.id}/attendance`}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-xs hover:border-amber-300 hover:bg-amber-50/40 transition"
            >
              <span className="flex items-center gap-2">
                <CalendarCheck className="h-4 w-4 text-indigo-600" />
                <span>Attendance</span>
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Link>

            <Link
              to={`/app/projects/${activeProject.id}/wages`}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-xs hover:border-emerald-300 hover:bg-emerald-50/40 transition"
            >
              <span className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-emerald-600" />
                <span>Wages</span>
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Link>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-medium text-slate-500 truncate">Budget</span>
                <IndianRupee className="h-4 w-4 sm:h-5 sm:w-5 text-indigo-600 shrink-0" />
              </div>
              <p className="mt-2 text-lg sm:text-2xl font-bold text-slate-900 truncate">
                {formatINR(activeProject.budget)}
              </p>
              {activeProject.budget > 0 && (
                <p className="mt-1 text-[11px] sm:text-xs text-slate-500">
                  {Math.round((activeProject.spent / activeProject.budget) * 100)}% utilized
                </p>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-medium text-slate-500 truncate">Total Spent</span>
                <IndianRupee className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-600 shrink-0" />
              </div>
              <p className="mt-2 text-lg sm:text-2xl font-bold text-slate-900 truncate">
                {formatINR(activeProject.spent)}
              </p>
              <p className="mt-1 text-[11px] sm:text-xs text-slate-500 truncate">
                Mat {formatINR(activeProject.materialSpent)} • Wages{" "}
                {formatINR(activeProject.wageSpent)}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-medium text-slate-500 truncate">Labourers</span>
                <Users className="h-4 w-4 sm:h-5 sm:w-5 text-amber-600 shrink-0" />
              </div>
              <p className="mt-2 text-lg sm:text-2xl font-bold text-slate-900">
                {workerSummary?.workers ?? activeProject.labourers ?? 0}
              </p>
              <p className="mt-1 text-[11px] sm:text-xs text-slate-500 truncate">
                Dues: {formatINR(workerSummary?.total_due || 0)}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-medium text-slate-500 truncate">Pending Orders</span>
                <Clock className="h-4 w-4 sm:h-5 sm:w-5 text-teal-600 shrink-0" />
              </div>
              <p className="mt-2 text-lg sm:text-2xl font-bold text-slate-900">
                {pendingOrdersCount}
              </p>
              <p className="mt-1 text-[11px] sm:text-xs text-slate-500 truncate">
                {materialSummary?.entries ?? 0} total entries
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Live Material Spend Breakdown */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Material Spend Breakdown
                  </h2>
                  <p className="text-xs text-slate-500">
                    Live totals by category from project material entries
                  </p>
                </div>
                <Link
                  to={`/app/projects/${activeProject.id}/materials`}
                  className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
                >
                  View all entries →
                </Link>
              </div>

              {metricsLoading ? (
                <div className="py-10 text-center text-sm text-slate-400">
                  Loading material metrics...
                </div>
              ) : !materialSummary || materialSummary.entries === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-200 p-8 text-center">
                  <Package className="mx-auto h-8 w-8 text-slate-300" />
                  <p className="mt-2 text-sm font-medium text-slate-700">
                    No material entries recorded for this project yet
                  </p>
                  <Link
                    to={`/app/projects/${activeProject.id}/materials`}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Material Entry</span>
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {/* Categories */}
                  <div className="space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      By Category
                    </p>
                    {materialSummary.by_category.map((row) => {
                      const pct =
                        materialSummary.total_amount > 0
                          ? Math.round((row.total / materialSummary.total_amount) * 100)
                          : 0;
                      return (
                        <div key={row.categoryName}>
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="font-medium text-slate-700">
                              {row.categoryName}
                            </span>
                            <span className="font-semibold text-slate-900">
                              {formatINR(row.total)} ({pct}%)
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={`h-full rounded-full ${getCategoryBarClass(row.categoryName)}`}
                              style={{ width: `${Math.max(pct, 4)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Top Materials */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Top Materials
                    </p>
                    <div className="divide-y divide-slate-100">
                      {materialSummary.by_material.slice(0, 5).map((m) => (
                        <div
                          key={`${m.materialName}-${m.unitShort}`}
                          className="flex items-center justify-between py-2 text-xs"
                        >
                          <div className="min-w-0 pr-2">
                            <p className="font-medium text-slate-800 truncate">
                              {m.materialName}
                            </p>
                            <p className="text-slate-400">
                              {formatQty(m.totalQty, m.unitShort)}
                            </p>
                          </div>
                          <span className="font-semibold text-slate-900 whitespace-nowrap">
                            {formatINR(m.totalAmount)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Site Details Card */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <h2 className="text-base font-semibold text-slate-900">Site Details</h2>

              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-2.5 text-slate-600">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  <span>{activeProject.contact || "No contact provided"}</span>
                </div>

                <div className="flex items-start gap-2.5 text-slate-600">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  <span>{activeProject.address || "No address provided"}</span>
                </div>

                {activeProject.mapLink && (
                  <a
                    href={activeProject.mapLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700"
                  >
                    <span>Open in Google Maps</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>

              {activeProject.images && activeProject.images.length > 0 && (
                <div className="pt-2">
                  <p className="mb-2 text-xs font-medium text-slate-500">Site Images</p>
                  <div className="grid grid-cols-3 gap-2">
                    {activeProject.images.slice(0, 6).map((img, idx) => (
                      <div
                        key={img.id || idx}
                        className="aspect-square overflow-hidden rounded-lg border border-slate-200 bg-slate-100"
                      >
                        <img
                          src={img.image || img}
                          alt={`Site ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {creating && <CreateProjectModal isOpen={creating} onClose={() => setCreating(false)} />}
    </div>
  );
}
