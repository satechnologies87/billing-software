
import api from "./api";

export const loginUser = async (credentials) => {
    try {
        const response = await api.post(
            "accounts/login/",
            credentials
        );

        sessionStorage.setItem("access", response.data.access);
        sessionStorage.setItem("refresh", response.data.refresh);
        sessionStorage.setItem(
            "user",
            JSON.stringify(response.data.user)
        );

        return response.data;

    } catch (error) {
        console.error(
            "Login error:",
            error.response?.data || error.message
        );

        throw error;
    }
};

export const logoutUser = () => {
    sessionStorage.removeItem("access");
    sessionStorage.removeItem("refresh");
    sessionStorage.removeItem("user");
};
