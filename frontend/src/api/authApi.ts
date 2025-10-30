import axiosClient from "./axiosClient";


export const authApi = {
    login: (data: { username: string; password: string }) =>
        axiosClient.post("/auth/login", data),

    register: (data: { username: string; email: string; password: string }) =>
        axiosClient.post("/auth/register", data),
};