import React from "react";
import { useParams } from "react-router-dom";
import { useProjects } from "../context/ProjectContext";

export default function ModulePlaceholder({ title }) {
  const { projectId } = useParams();
  const { projects, activeProject } = useProjects();

  const project =
    (projectId && projects.find((p) => String(p.id) === String(projectId))) || activeProject;

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        {project && (
          <p className="mt-1 text-sm text-slate-500">
            Project: <span className="font-medium text-slate-700">{project.name}</span>
          </p>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h2 className="text-lg font-semibold text-slate-800">{title} — Coming Soon</h2>
        <p className="mt-2 text-sm text-slate-500">
          This module is currently under development{project ? ` for ${project.name}` : ""}.
        </p>
      </div>
    </div>
  );
}
