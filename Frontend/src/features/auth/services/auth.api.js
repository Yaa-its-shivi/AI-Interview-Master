import api from "../../../lib/api"

export async function register({ username, email, password }) {
    const { data } = await api.post("/api/auth/register", { username, email, password })
    return data
}

export async function login({ email, password }) {
    const { data } = await api.post("/api/auth/login", { email, password })
    return data
}

export async function logout() {
    const { data } = await api.post("/api/auth/logout")
    return data
}

export async function getMe() {
    const { data } = await api.get("/api/auth/get-me")
    return data
}
