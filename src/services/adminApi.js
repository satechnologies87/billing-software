import api from "./api";

const unwrapList = (data) => data?.results ?? data;

export const getApiError = (err, fallback = "Something went wrong. Please try again.") => {
  const data = err?.response?.data;
  if (!data) return err?.message === "Network Error" ? "Cannot reach the server." : fallback;
  if (typeof data === "string") return fallback;
  if (data.detail) return data.detail;
  return Object.entries(data)
    .map(([field, msgs]) => `${field}: ${[].concat(msgs).join(" ")}`)
    .join(" | ");
};

const STATUS_LABEL = { active: "Active", on_hold: "On hold", completed: "Completed" };

const projectFromApi = (p) => ({
  id: p.id, name: p.name, owner: p.owner_name, contact: p.owner_contact,
  address: p.address, mapLink: p.map_link, startDate: p.start_date, endDate: p.end_date,
  budget: Number(p.budget) || 0, status: STATUS_LABEL[p.status] || p.status,
  notes: p.notes, images: p.images || [],
  spent: Number(p.total_spent) || 0, labourers: p.labourer_count || 0, progress: 0,
});

const projectToApi = (f) => ({
  name: f.name, owner_name: f.owner, owner_contact: f.contact || "",
  address: f.address || "", map_link: f.mapLink || "",
  start_date: f.startDate || null, end_date: f.endDate || null,
  budget: f.budget === "" || f.budget == null ? 0 : f.budget, notes: f.notes || "",
});

export const adminApi = {
  // Projects
  getProjects: () => api.get("projects/").then((res) => unwrapList(res.data).map(projectFromApi)),
  createProject: (form) => api.post("projects/", projectToApi(form)).then((res) => projectFromApi(res.data)),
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
};
