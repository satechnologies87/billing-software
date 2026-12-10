import api from "./api";

export const loginUser = async (credentials) => {

    const response = await api.post(
        "accounts/login/",
        credentials
    );

    sessionStorage.setItem(
        "access",
        response.data.access
    );

    sessionStorage.setItem(
        "refresh",
        response.data.refresh
    );

    sessionStorage.setItem(
        "user",
        JSON.stringify(response.data.user)
    );

    return response.data;
};

export const logoutUser = () => {
    sessionStorage.removeItem("access");
    sessionStorage.removeItem("refresh");
    sessionStorage.removeItem("user");
};