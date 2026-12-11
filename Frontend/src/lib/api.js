import axios from "axios"

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
    withCredentials: true,
})

let handleUnauthorized = null

export function setUnauthorizedHandler(handler) {
    handleUnauthorized = handler
}

// A 401 on any request means the session is gone, so the app returns to the login page.
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401 && handleUnauthorized) {
            handleUnauthorized()
        }
        return Promise.reject(error)
    }
)

export function getErrorMessage(error, fallback = "Something went wrong. Please try again.") {
    if (error?.response?.data?.message) {
        return error.response.data.message
    }
    if (error?.request && !error?.response) {
        return "Cannot reach the server. Please check that the backend is running."
    }
    return fallback
}

export default api
