import axios from "axios";
import { API_TIMEOUT, BASE_URL } from "./constants";

const axiosInstance = axios.create({
    baseURL: BASE_URL,
    withCredentials: true,
    timeout: API_TIMEOUT || 10000,
    headers: {
        "Content-Type": "application/json",
    },
});

export default axiosInstance;