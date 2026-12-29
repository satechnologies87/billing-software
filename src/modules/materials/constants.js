export const ENTRY_STATUSES = [
  {
    value: "ordered",
    label: "Ordered",
    badge: "bg-amber-50 text-amber-800 border-amber-200",
    dot: "bg-amber-500",
  },
  {
    value: "delivered",
    label: "Delivered",
    badge: "bg-emerald-50 text-emerald-800 border-emerald-200",
    dot: "bg-emerald-500",
  },
  {
    value: "used",
    label: "Used on site",
    badge: "bg-sky-50 text-sky-800 border-sky-200",
    dot: "bg-sky-500",
  },
  {
    value: "returned",
    label: "Returned",
    badge: "bg-rose-50 text-rose-700 border-rose-200",
    dot: "bg-rose-500",
  },
];

export const STATUS_MAP = Object.fromEntries(
  ENTRY_STATUSES.map((s) => [s.value, s])
);

const CATEGORY_PALETTE = [
  "bg-amber-50 text-amber-800 border-amber-200",
  "bg-sky-50 text-sky-800 border-sky-200",
  "bg-teal-50 text-teal-800 border-teal-200",
  "bg-purple-50 text-purple-800 border-purple-200",
  "bg-indigo-50 text-indigo-800 border-indigo-200",
  "bg-emerald-50 text-emerald-800 border-emerald-200",
  "bg-orange-50 text-orange-800 border-orange-200",
  "bg-rose-50 text-rose-800 border-rose-200",
];

const BAR_PALETTE = [
  "bg-indigo-600",
  "bg-teal-600",
  "bg-amber-500",
  "bg-sky-500",
  "bg-purple-500",
  "bg-emerald-500",
  "bg-orange-500",
  "bg-rose-500",
];

const KNOWN_CATEGORY_INDEX = {
  Masonry: 0,
  Electrical: 1,
  Plumbing: 2,
  Painting: 3,
  Interior: 4,
  Landscaping: 5,
  Flooring: 6,
};

function hashName(name = "") {
  let h = 0;
  for (let i = 0; i < name.length; i += 1) {
    h = (h * 31 + name.charCodeAt(i)) % 997;
  }
  return h;
}

export function getCategoryBadgeClass(name = "") {
  const idx =
    KNOWN_CATEGORY_INDEX[name] ?? hashName(name) % CATEGORY_PALETTE.length;
  return CATEGORY_PALETTE[idx % CATEGORY_PALETTE.length];
}

export function getCategoryBarClass(name = "") {
  const idx =
    KNOWN_CATEGORY_INDEX[name] ?? hashName(name) % BAR_PALETTE.length;
  return BAR_PALETTE[idx % BAR_PALETTE.length];
}
