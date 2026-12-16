import React, { useState } from "react";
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
  FileText,
} from "lucide-react";
import { useProjects } from "../../context/ProjectContext";
import ProjectSwitcher from "../../components/ProjectSwitcher";
import CreateProjectModal from "../projects/CreateProjectModal";

const formatINR = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const WEEKLY_SPEND = [
  { day: "Mon", value: 35 },
  { day: "Tue", value: 58 },
  { day: "Wed", value: 42 },
  { day: "Thu", value: 76 },
  { day: "Fri", value: 64 },
  { day: "Sat", value: 49 },
  { day: "Sun", value: 25 },
];

export default function DashboardPage() {
  const { projects, activeProject, selectProject, reload, loading, error } = useProjects();
  const [creating, setCreating] = useState(false);

  const totalProjects = projects.length;
  const activeCount = projects.filter((p) => p.status === "Active").length;
  const totalLabourers = projects.reduce((sum, p) => sum + (p.labourers || 0), 0);
  const totalSpent = projects.reduce((sum, p) => sum + (p.spent || 0), 0);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {activeProject ? activeProject.name : "Dashboard"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {activeProject
              ? activeProject.address || "Project overview & site metrics"
              : "Overview of all construction projects"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <ProjectSwitcher onCreateProject={() => setCreating(true)} />
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">Total Projects</span>
                <FolderKanban className="h-5 w-5 text-indigo-600" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">{totalProjects}</p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">Active Projects</span>
                <Building2 className="h-5 w-5 text-emerald-600" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">{activeCount}</p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">Labourers on Site</span>
                <Users className="h-5 w-5 text-amber-600" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">{totalLabourers}</p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">Total Spent</span>
                <IndianRupee className="h-5 w-5 text-indigo-600" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">{formatINR(totalSpent)}</p>
            </div>
          </div>

          {projects.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-sm">
              <Building2 className="mx-auto h-10 w-10 text-slate-400" />
              <h2 className="mt-3 text-base font-semibold text-slate-900">No projects yet</h2>
              <p className="mt-1 text-sm text-slate-500">
                Create your first construction project to start tracking labourers and procurement.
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">Budget</span>
                <IndianRupee className="h-5 w-5 text-indigo-600" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {formatINR(activeProject.budget)}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">Spent</span>
                <IndianRupee className="h-5 w-5 text-emerald-600" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {formatINR(activeProject.spent)}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">Labourers Today</span>
                <Users className="h-5 w-5 text-amber-600" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {activeProject.labourers || 0}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">Pending POs</span>
                <FileText className="h-5 w-5 text-slate-500" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">0</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Dummy Weekly Spend Bar Chart */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
              <h2 className="text-base font-semibold text-slate-900">Weekly Spend</h2>
              <p className="text-xs text-slate-500">Sample daily expenditure trend</p>
              <div className="mt-6 flex h-48 items-end justify-between gap-3">
                {WEEKLY_SPEND.map((item) => (
                  <div key={item.day} className="flex flex-1 flex-col items-center gap-2">
                    <div className="w-full max-w-[40px] rounded-t-md bg-indigo-100 flex items-end h-36">
                      <div
                        className="w-full rounded-t-md bg-indigo-600 transition-all"
                        style={{ height: `${item.value}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium text-slate-500">{item.day}</span>
                  </div>
                ))}
              </div>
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
