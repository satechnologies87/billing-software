
import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api/";

const api = axios.create({
    baseURL: BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

api.interceptors.request.use((config) => {
    const token = sessionStorage.getItem("access");

    // Don't attach an old token to the login or refresh request
    if (
        token &&
        !config.url?.includes("accounts/login/") &&
        !config.url?.includes("accounts/refresh/")
    ) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

let refreshPromise = null;

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        const status = error?.response?.status;

        if (
            status === 401 &&
            originalRequest &&
            !originalRequest._retry &&
            !originalRequest.url?.includes("accounts/login/") &&
            !originalRequest.url?.includes("accounts/refresh/")
        ) {
            const refresh = sessionStorage.getItem("refresh");
            if (refresh) {
                originalRequest._retry = true;
                try {
                    if (!refreshPromise) {
                        refreshPromise = axios
                            .post(`${BASE_URL}accounts/refresh/`, { refresh })
                            .then((res) => {
                                sessionStorage.setItem("access", res.data.access);
                                if (res.data.refresh) {
                                    sessionStorage.setItem("refresh", res.data.refresh);
                                }
                                return res.data.access;
                            })
                            .finally(() => {
                                refreshPromise = null;
                            });
                    }
                    const newAccess = await refreshPromise;
                    originalRequest.headers.Authorization = `Bearer ${newAccess}`;
                    return api(originalRequest);
                } catch {
                    sessionStorage.removeItem("access");
                    sessionStorage.removeItem("refresh");
                    sessionStorage.removeItem("user");
                    if (window.location.pathname !== "/login") {
                        window.location.href = "/login";
                    }
                }
            }
        }
        return Promise.reject(error);
    }
);

export default api;

