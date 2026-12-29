import React from "react";
import { STATUS_MAP } from "../constants";

export default function MaterialStatusBadge({ status }) {
  const meta = STATUS_MAP[status] || {
    label: status || "Unknown",
    badge: "bg-slate-100 text-slate-700 border-slate-200",
    dot: "bg-slate-400",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${meta.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      <span>{meta.label}</span>
    </span>
  );
}
