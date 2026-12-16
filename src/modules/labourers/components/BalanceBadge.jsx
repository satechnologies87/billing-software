import React from "react";
import { inr } from "../../../utils/format";

export default function BalanceBadge({ balance }) {
  const val = Number(balance) || 0;

  if (val > 0) {
    return (
      <span className="inline-flex items-center rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700 border border-rose-200">
        {inr(val)} due
      </span>
    );
  }

  if (val < 0) {
    return (
      <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 border border-amber-200">
        {inr(Math.abs(val))} advance
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 border border-emerald-200">
      Settled
    </span>
  );
}
