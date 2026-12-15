import axios from 'axios'
import { storage } from './storage';

// Abstracted axios instance with baseURL 
const axiosInstance = axios.create({
    // in js ye || aese kaam kre h ki jo pehle mil jaye vo truth hojae so idhr it works but cors mien put in arr. so ek ko dekhke dusre ko na udade 
    baseURL: import.meta.env.VITE_BASE_URL || import.meta.env.VITE_SERVER_URL,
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