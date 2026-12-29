import api from "./api";

const unwrapList = (data) => data?.results ?? data;

export const getApiError = (err, fallback = "Something went wrong. Please try again.") => {
  const data = err?.response?.data;
  if (!data) return err?.message === "Network Error" ? "Cannot reach the server." : fallback;
  if (typeof data === "string") return fallback;
  if (data.detail) return data.detail;
  if (data.non_field_errors) return [].concat(data.non_field_errors).join(" ");
  return Object.entries(data)
    .map(([field, msgs]) => `${field}: ${[].concat(msgs).join(" ")}`)
    .join(" | ");
};

const STATUS_LABEL = { active: "Active", on_hold: "On hold", completed: "Completed" };

const projectFromApi = (p) => ({
  id: p.id, name: p.name, owner: p.owner_name, contact: p.owner_contact,
  address: p.address, mapLink: p.map_link, startDate: p.start_date, endDate: p.end_date,
  budget: Number(p.budget) || 0, status: STATUS_LABEL[p.status] || p.status,
  rawStatus: p.status || "active",
  notes: p.notes, images: p.images || [],
  wageSpent: Number(p.wage_spent) || 0,
  materialSpent: Number(p.material_spent) || 0,
  spent: Number(p.total_spent) || 0, labourers: p.labourer_count || 0, progress: 0,
});

const projectToApi = (f) => ({
  name: f.name, owner_name: f.owner, owner_contact: f.contact || "",
  address: f.address || "", map_link: f.mapLink || "",
  start_date: f.startDate || null, end_date: f.endDate || null,
  budget: f.budget === "" || f.budget == null ? 0 : f.budget, notes: f.notes || "",
  ...(f.status ? { status: f.status } : {}),
});

const normalizeMaterialSummary = (data) => {
  if (!data) {
    return { entries: 0, total_amount: 0, by_category: [], by_material: [] };
  }
  return {
    entries: Number(data.entries) || 0,
    total_amount: Number(data.total_amount) || 0,
    by_category: (data.by_category || []).map((row) => ({
      categoryName:
        row.material__category__name ??
        row.material_category_name ??
        row.category_name ??
        "Uncategorized",
      total: Number(row.total) || 0,
    })),
    by_material: (data.by_material || []).map((row) => ({
      materialName: row.material__name ?? row.material_name ?? "Unknown",
      unitShort:
        row.material__unit__short_name ??
        row.materialunit_short_name ??
        row.unit_short ??
        "",
      totalQty: Number(row.total_qty) || 0,
      totalAmount: Number(row.total_amount) || 0,
    })),
  };
};

const cleanParams = (params = {}) => {
  const out = {};
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") {
      out[k] = v;
    }
  });
  return out;
};

export const adminApi = {
  // Account
  getCurrentUser: () => api.get("accounts/me/").then((res) => res.data),

  // Projects
  getProjects: () => api.get("projects/").then((res) => unwrapList(res.data).map(projectFromApi)),
  createProject: (form) => api.post("projects/", projectToApi(form)).then((res) => projectFromApi(res.data)),
  updateProject: (id, form) => api.patch(`projects/${id}/`, projectToApi(form)).then((res) => projectFromApi(res.data)),
  deleteProject: (id) => api.delete(`projects/${id}/`).then((res) => res.data),
  uploadProjectImages: (projectId, files) => {
    const data = new FormData();
    files.forEach((file) => data.append("images", file));
    return api.post(`projects/${projectId}/images/`, data).then((res) => res.data);
  },
  getProjectSummary: () => api.get("projects/summary/").then((res) => res.data),

  // Labourers & Departments
  getDepartments: () => api.get("departments/").then((res) => unwrapList(res.data)),
  getLabourerPool: () => api.get("labourers/").then((res) => unwrapList(res.data)),
  getWorkers: (projectId, params = {}) =>
    api.get(`projects/${projectId}/workers/`, { params }).then((res) => unwrapList(res.data)),
  addWorker: (projectId, body) =>
    api.post(`projects/${projectId}/workers/`, body).then((res) => res.data),
  updateWorker: (projectId, id, body) =>
    api.patch(`projects/${projectId}/workers/${id}/`, body).then((res) => res.data),
  removeWorker: (projectId, id) =>
    api.delete(`projects/${projectId}/workers/${id}/`).then((res) => res.data),
  getWorkerSummary: (projectId) =>
    api.get(`projects/${projectId}/workers/summary/`).then((res) => res.data),
  getWorkerLedger: (projectId, id) =>
    api.get(`projects/${projectId}/workers/${id}/ledger/`).then((res) => res.data),

  // Attendance
  getAttendanceSheet: (projectId, date) =>
    api.get(`projects/${projectId}/attendance/sheet/`, { params: { date } }).then((res) => unwrapList(res.data)),
  saveAttendanceBulk: (projectId, date, entries) =>
    api.post(`projects/${projectId}/attendance/bulk/`, { date, entries }).then((res) => res.data),

  // Payments
  getPayments: (projectId, params = {}) =>
    api.get(`projects/${projectId}/payments/`, { params }).then((res) => unwrapList(res.data)),
  addPayment: (projectId, body) =>
    api.post(`projects/${projectId}/payments/`, body).then((res) => res.data),
  deletePayment: (projectId, id) =>
    api.delete(`projects/${projectId}/payments/${id}/`).then((res) => res.data),

  // Materials — Global Lookup & Catalog
  getMaterialUnits: () =>
    api.get("materials/units/").then((res) => unwrapList(res.data)),

  getMaterialCategories: () =>
    api.get("materials/categories/").then((res) => unwrapList(res.data)),
  createMaterialCategory: (body) =>
    api.post("materials/categories/", body).then((res) => res.data),
  updateMaterialCategory: (id, body) =>
    api.patch(`materials/categories/${id}/`, body).then((res) => res.data),
  deleteMaterialCategory: (id) =>
    api.delete(`materials/categories/${id}/`).then((res) => res.data),

  getMaterialCatalog: (params = {}) =>
    api.get("materials/catalog/", { params: cleanParams(params) }).then((res) => unwrapList(res.data)),
  createMaterial: (body) =>
    api.post("materials/catalog/", body).then((res) => res.data),
  updateMaterial: (id, body) =>
    api.patch(`materials/catalog/${id}/`, body).then((res) => res.data),
  deleteMaterial: (id) =>
    api.delete(`materials/catalog/${id}/`).then((res) => res.data),

  getSuppliers: () =>
    api.get("materials/suppliers/").then((res) => unwrapList(res.data)),
  createSupplier: (body) =>
    api.post("materials/suppliers/", body).then((res) => res.data),
  updateSupplier: (id, body) =>
    api.patch(`materials/suppliers/${id}/`, body).then((res) => res.data),
  deleteSupplier: (id) =>
    api.delete(`materials/suppliers/${id}/`).then((res) => res.data),

  // Materials — Project-Scoped Entries & Summary
  getProjectMaterials: (projectId, params = {}) =>
    api
      .get(`projects/${projectId}/materials/`, { params: cleanParams(params) })
      .then((res) => unwrapList(res.data)),
  createProjectMaterial: (projectId, body) =>
    api.post(`projects/${projectId}/materials/`, body).then((res) => res.data),
  updateProjectMaterial: (projectId, id, body) =>
    api.patch(`projects/${projectId}/materials/${id}/`, body).then((res) => res.data),
  deleteProjectMaterial: (projectId, id) =>
    api.delete(`projects/${projectId}/materials/${id}/`).then((res) => res.data),
  getProjectMaterialSummary: (projectId, params = {}) =>
    api
      .get(`projects/${projectId}/materials/summary/`, { params: cleanParams(params) })
      .then((res) => normalizeMaterialSummary(res.data)),
};

