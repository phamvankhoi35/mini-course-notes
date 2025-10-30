import axiosClient from "./axiosClient";


export const noteApi = {
    getAll: () => axiosClient.get("/notes/public"),
    getById: (id: number) => axiosClient.get(`/notes/${id}`),
    create: (data: FormData) =>
        axiosClient.post("/notes", data, { headers: { "Content-Type": "multipart/form-data" } }),
    update: (id: number, data: FormData) =>
        axiosClient.put(`/notes/${id}`, data, { headers: { "Content-Type": "multipart/form-data" } }),
    remove: (id: number) => axiosClient.delete(`/notes/${id}`),
};