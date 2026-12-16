import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Check, Plus, Layers } from "lucide-react";
import { useProjects } from "../context/ProjectContext";

export default function ProjectSwitcher({ onCreateProject }) {
  const { projects, activeProject, selectProject } = useProjects();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
      >
        <Layers className="h-4 w-4 text-indigo-600" />
        <span className="max-w-[180px] truncate">
          {activeProject ? activeProject.name : "All projects overview"}
        </span>
        <ChevronDown className="h-4 w-4 text-slate-400" />
      </button>

      {open && (
        <div className="absolute right-0 z-40 mt-2 w-72 rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg">
          <button
            type="button"
            onClick={() => {
              selectProject(null);
              setOpen(false);
            }}
            className="flex w-full items-center justify-between px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
          >
            <span className="font-medium">All projects overview</span>
            {!activeProject && <Check className="h-4 w-4 text-indigo-600" />}
          </button>

          {projects.length > 0 && <div className="my-1 border-t border-slate-100" />}

          <div className="max-h-60 overflow-y-auto">
            {projects.map((project) => {
              const isSelected = activeProject && String(activeProject.id) === String(project.id);
              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => {
                    selectProject(project.id);
                    setOpen(false);
                  }}
                  className="flex w-full items-center justify-between px-4 py-2 text-left hover:bg-slate-50"
                >
                  <div className="min-w-0 pr-2">
                    <p className="truncate text-sm font-medium text-slate-900">{project.name}</p>
                    {project.address && (
                      <p className="truncate text-xs text-slate-500">{project.address}</p>
                    )}
                  </div>
                  {isSelected && <Check className="h-4 w-4 shrink-0 text-indigo-600" />}
                </button>
              );
            })}
          </div>

          <div className="my-1 border-t border-slate-100" />

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onCreateProject?.();
            }}
            className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm font-medium text-indigo-600 hover:bg-indigo-50"
          >
            <Plus className="h-4 w-4" />
            <span>Create project</span>
          </button>
        </div>
      )}
    </div>
  );
}
