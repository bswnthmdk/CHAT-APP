import axios from "axios";

const instance = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/chat-app/api",
  withCredentials: true, // Important for cookies
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor - Add auth token if available
instance.interceptors.request.use(
  (config) => {
    // You can add auth token here if stored in localStorage
    const user = localStorage.getItem("chat-user");
    if (user) {
      try {
        const userData = JSON.parse(user);
        // If your backend sends a token, add it here
        // config.headers.Authorization = `Bearer ${userData.token}`;
      } catch (error) {
        console.error("Error parsing user data:", error);
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors globally
instance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear user data and redirect to login
      localStorage.removeItem("chat-user");
      window.location.href = "/users/login";
    }
    return Promise.reject(error);
  }
);

export default instance;
