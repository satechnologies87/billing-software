import React, { useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Calendar, AlertTriangle, Check } from "lucide-react";
import { useProjects } from "../../context/ProjectContext";
import { useToast } from "../../components/Toast";
import { useDepartments } from "../../hooks/useDepartments";
import { useAttendanceSheet } from "../../hooks/useAttendanceSheet";
import { inr, todayISO } from "../../utils/format";
import DepartmentTabs from "./components/DepartmentTabs";

const shiftDate = (dateStr, delta) => {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d + delta);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
};

const getWeekday = (dateStr) => {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", { weekday: "long" });
};

export default function AttendancePage() {
  const { projectId } = useParams();
  const { projects, activeProject, reload: reloadProjects } = useProjects();
  const { showToast } = useToast();

  const project =
    projects.find((p) => String(p.id) === String(projectId)) || activeProject;

  const [date, setDate] = useState(todayISO);
  const [pendingDate, setPendingDate] = useState(null);
  const [selectedDept, setSelectedDept] = useState("");

  const { data: departments } = useDepartments();
  const {
    data: sheet,
    marks,
    loading,
    saving,
    error,
    setStatus,
    markAll,
    dirty,
    dirtyCount,
    counts,
    estimatedWages,
    save,
  } = useAttendanceSheet(projectId, date);

  const today = todayISO();
  const isFuture = date > today;

  const selectedDeptName = useMemo(() => {
    if (!selectedDept) return "";
    return departments.find((d) => String(d.id) === String(selectedDept))?.name || "";
  }, [departments, selectedDept]);

  const filteredSheet = useMemo(() => {
    if (!selectedDeptName) return sheet;
    return sheet.filter((row) => row.department_name === selectedDeptName);
  }, [sheet, selectedDeptName]);

  const requestDateChange = (nextDate) => {
    if (!nextDate || nextDate === date) return;
    if (dirty) {
      setPendingDate(nextDate);
    } else {
      setDate(nextDate);
    }
  };

  const handleSave = async () => {
    const ok = await save();
    if (ok) {
      showToast("Attendance saved");
      reloadProjects();
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-28 max-w-7xl mx-auto space-y-5 sm:space-y-6">
      {/* Header & Date Control */}
      <div className="flex flex-col gap-3 sm:gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Attendance</h1>
          <p className="mt-0.5 sm:mt-1 text-xs sm:text-sm text-slate-500 truncate">
            {project ? project.name : "Daily attendance"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => requestDateChange(shiftDate(date, -1))}
            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
            aria-label="Previous day"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="relative flex items-center flex-1 sm:flex-none min-w-[140px]">
            <Calendar className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
            <input
              type="date"
              value={date}
              onChange={(e) => requestDateChange(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-1.5 text-sm font-medium text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <button
            type="button"
            onClick={() => requestDateChange(shiftDate(date, 1))}
            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
            aria-label="Next day"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => requestDateChange(today)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Today
          </button>

          <span className="text-xs sm:text-sm font-medium text-slate-600">
            {getWeekday(date)}
          </span>
          {isFuture && (
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 border border-amber-200">
              Future date
            </span>
          )}
        </div>
      </div>

      {/* Unsaved Date Change Warning */}
      {pendingDate && (
        <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
            <span>You have {dirtyCount} unsaved changes. Discard them and switch date?</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setDate(pendingDate);
                setPendingDate(null);
              }}
              className="rounded-lg bg-amber-600 px-3 py-1 text-xs font-medium text-white hover:bg-amber-700"
            >
              Discard & switch
            </button>
            <button
              type="button"
              onClick={() => setPendingDate(null)}
              className="rounded-lg border border-amber-300 bg-white px-3 py-1 text-xs font-medium text-amber-800 hover:bg-amber-100"
            >
              Stay
            </button>
          </div>
        </div>
      )}

      {/* Day Summary Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Present: {counts.present}
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-amber-700">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            Half day: {counts.half_day}
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-rose-700">
            <span className="h-2 w-2 rounded-full bg-rose-500" />
            Absent: {counts.absent}
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-500">
            <span className="h-2 w-2 rounded-full bg-slate-300" />
            Not marked: {counts.unmarked}
          </span>
        </div>

        <div className="text-sm text-slate-600">
          Estimated wages for the day:{" "}
          <span className="font-bold text-slate-900">{inr(estimatedWages)}</span>
        </div>
      </div>

      {/* Filters & Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <DepartmentTabs
          departments={departments}
          selected={selectedDept}
          onSelect={setSelectedDept}
        />

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => markAll("present", true)}
            disabled={loading || sheet.length === 0}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Mark all present
          </button>
          <button
            type="button"
            onClick={() => markAll(null, false)}
            disabled={loading || sheet.length === 0}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Reset day
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Sheet */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading attendance sheet...
          </div>
        ) : sheet.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-medium text-slate-700">
              No active workers on this site yet.
            </p>
            <Link
              to={`/app/projects/${projectId}/labourers`}
              className="mt-3 inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Go to Labourers
            </Link>
          </div>
        ) : filteredSheet.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No workers in {selectedDeptName}.
          </div>
        ) : (
          <>
            {/* Mobile Touch Cards */}
            <div className="md:hidden divide-y divide-slate-100">
              {filteredSheet.map((row) => {
                const st = marks[row.assignment];
                return (
                  <div key={row.assignment} className="p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 truncate">
                          {row.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {row.department_name || "Other"}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-slate-700 shrink-0">
                        {inr(row.day_rate)}/day
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
                      <button
                        type="button"
                        onClick={() => setStatus(row.assignment, "present")}
                        className={`rounded-md py-2 text-xs font-medium transition ${
                          st === "present"
                            ? "bg-emerald-600 text-white shadow-sm"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        Present
                      </button>
                      <button
                        type="button"
                        onClick={() => setStatus(row.assignment, "half_day")}
                        className={`rounded-md py-2 text-xs font-medium transition ${
                          st === "half_day"
                            ? "bg-amber-500 text-white shadow-sm"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        Half day
                      </button>
                      <button
                        type="button"
                        onClick={() => setStatus(row.assignment, "absent")}
                        className={`rounded-md py-2 text-xs font-medium transition ${
                          st === "absent"
                            ? "bg-rose-600 text-white shadow-sm"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        Absent
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Worker</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3 text-right">Day Rate</th>
                    <th className="px-4 py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSheet.map((row) => {
                    const st = marks[row.assignment];
                    return (
                      <tr key={row.assignment} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-medium text-slate-900">
                          {row.name}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {row.department_name || "Other"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right text-slate-700">
                          {inr(row.day_rate)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right">
                          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                            <button
                              type="button"
                              onClick={() => setStatus(row.assignment, "present")}
                              className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                                st === "present"
                                  ? "bg-emerald-600 text-white shadow-sm"
                                  : "text-slate-600 hover:text-slate-900"
                              }`}
                            >
                              Present
                            </button>
                            <button
                              type="button"
                              onClick={() => setStatus(row.assignment, "half_day")}
                              className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                                st === "half_day"
                                  ? "bg-amber-500 text-white shadow-sm"
                                  : "text-slate-600 hover:text-slate-900"
                              }`}
                            >
                              Half day
                            </button>
                            <button
                              type="button"
                              onClick={() => setStatus(row.assignment, "absent")}
                              className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                                st === "absent"
                                  ? "bg-rose-600 text-white shadow-sm"
                                  : "text-slate-600 hover:text-slate-900"
                              }`}
                            >
                              Absent
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Sticky Bottom Save Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 px-4 sm:px-6 py-3 backdrop-blur lg:left-64 xl:left-72">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <span className="text-xs sm:text-sm font-medium text-slate-600 truncate">
            {dirty ? `${dirtyCount} unsaved changes` : "All changes saved"}
          </span>
          <button
            type="button"
            disabled={!dirty || saving}
            onClick={handleSave}
            className="shrink-0 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 sm:px-5 py-2 text-xs sm:text-sm font-medium text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Check className="h-4 w-4" />
            <span>{saving ? "Saving..." : "Save attendance"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
