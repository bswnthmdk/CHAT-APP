import { createContext, useContext, useState, useEffect } from "react";
import axios from "../api/axios";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context)
    throw new Error("useAuth must be used within AuthContextProvider");
  return context;
};

export const AuthContextProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // initialize axios default to include token if stored
  useEffect(() => {
    const raw = localStorage.getItem("chat-user");
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        setCurrentUser(parsed.user || parsed); // handle different stored shapes
        if (parsed.token) {
          axios.defaults.headers.common[
            "Authorization"
          ] = `Bearer ${parsed.token}`;
        }
      } catch (err) {
        console.error("Error parsing user data:", err);
        localStorage.removeItem("chat-user");
      }
    }
    setLoading(false);
  }, []);

  // Signup (send fullname, username, email, password)
  const signup = async (fullname, username, email, password) => {
    try {
      const response = await axios.post("/users/signup", {
        fullname,
        username,
        email,
        password,
      });

      // backend returns { success, message, user }
      if (response.data?.success) {
        const userData = response.data.user;
        // backend might not return token here; if it does include token, store it
        const token = response.data.token || null;
        const store = token ? { user: userData, token } : { user: userData };
        localStorage.setItem("chat-user", JSON.stringify(store));
        if (token)
          axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        setCurrentUser(userData);
        return { success: true };
      }

      return {
        success: false,
        message: response.data?.message || "Signup failed",
      };
    } catch (error) {
      console.error("Signup error:", error);
      return {
        success: false,
        message: error.response?.data?.message || "Signup failed",
      };
    }
  };

  // Login (send identifier, password)
  const login = async (identifier, password) => {
    try {
      const response = await axios.post("/users/login", {
        identifier,
        password,
      });

      // backend returns { success, message, user, token } and sets cookies
      if (response.data?.success) {
        const userData = response.data.user;
        const token = response.data.token || null;
        const store = token ? { user: userData, token } : { user: userData };
        localStorage.setItem("chat-user", JSON.stringify(store));
        if (token)
          axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        setCurrentUser(userData);
        return { success: true };
      }

      return {
        success: false,
        message: response.data?.message || "Login failed",
      };
    } catch (error) {
      console.error("Login error:", error);
      return {
        success: false,
        message: error.response?.data?.message || "Login failed",
      };
    }
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem("chat-user");
    delete axios.defaults.headers.common["Authorization"];
    // optionally call a backend logout endpoint that clears cookies
  };

  const updateProfile = async (profileData) => {
    try {
      const response = await axios.put("/users/update-profile", profileData);
      if (response.data?.success) {
        const updatedUser = response.data.user;
        // keep token from localStorage if present
        const raw = localStorage.getItem("chat-user");
        let store = { user: updatedUser };
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.token) store.token = parsed.token;
        }
        localStorage.setItem("chat-user", JSON.stringify(store));
        setCurrentUser(updatedUser);
        return { success: true };
      }
      return {
        success: false,
        message: response.data?.message || "Update failed",
      };
    } catch (error) {
      console.error("Update profile error:", error);
      return {
        success: false,
        message: error.response?.data?.message || "Update failed",
      };
    }
  };

  return (
    <AuthContext.Provider
      value={{ currentUser, loading, signup, login, logout, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
};
