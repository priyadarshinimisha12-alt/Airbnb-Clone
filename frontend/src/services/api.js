import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach Bearer token if user is logged in
api.interceptors.request.use(
  (config) => {
    const savedUser = localStorage.getItem("airbnb_user");
    if (savedUser) {
      try {
        const { token } = JSON.parse(savedUser);
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      } catch {
        localStorage.removeItem("airbnb_user");
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
