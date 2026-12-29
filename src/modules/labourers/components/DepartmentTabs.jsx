import React from "react";

export default function DepartmentTabs({
  departments = [],
  selected,
  onSelect,
  byDepartment = {},
  totalCount,
}) {
  const chipClass = (active) =>
    `inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
      active
        ? "bg-indigo-600 text-white shadow-sm"
        : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
    }`;

  return (
    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
      <button
        type="button"
        onClick={() => onSelect("")}
        className={chipClass(!selected)}
      >
        <span>All</span>
        {totalCount !== undefined && (
          <span
            className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
              !selected ? "bg-indigo-500 text-white" : "bg-slate-100 text-slate-600"
            }`}
          >
            {totalCount}
          </span>
        )}
      </button>

      {departments.map((dept) => {
        const isActive = String(selected) === String(dept.id);
        const count = byDepartment?.[dept.name];
        return (
          <button
            key={dept.id}
            type="button"
            onClick={() => onSelect(String(dept.id))}
            className={chipClass(isActive)}
          >
            <span>{dept.name}</span>
            {count !== undefined && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                  isActive ? "bg-indigo-500 text-white" : "bg-slate-100 text-slate-600"
                }`}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
