import axios from 'axios'
import { storage } from './storage';

const baseURL = import.meta.env.PROD
    ? import.meta.env.VITE_SERVER_URL || 'https://labsync-1xus.onrender.com/api'
    : import.meta.env.VITE_BASE_URL || import.meta.env.VITE_SERVER_URL;

const axiosInstance = axios.create({
    baseURL,
    withCredentials: true,
});

// attach token and role when requesting
axiosInstance.interceptors.request.use((config) => {
    const token = storage.getToken()
    const role = storage.getRole()

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    if (role) {
        config.headers["x-user-role"] = role;
    }

    if (config.params) {
        config.params = Object.fromEntries(
            Object.entries(config.params).filter(
                ([_, value]) => value !== "" && value != null
            )
        );
    }

    return config
})

// checking response status and errors
axiosInstance.interceptors.response.use(
    (response) => {
        console.log("[Axios ← Response]", response.status, response.config.url);
        return response;
    },
    (error) => {
        console.log("[Axios Error]",  error.message);
        return Promise.reject(error);
    }
)

export default axiosInstance;