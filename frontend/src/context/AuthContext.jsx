import { createContext, useContext, useState, useEffect } from "react";
import axios from "../api/axios";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthContextProvider");
  }
  return context;
};

export const AuthContextProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check if user is already logged in (check localStorage)
  useEffect(() => {
    const checkAuth = async () => {
      const user = localStorage.getItem("chat-user");
      if (user) {
        try {
          setCurrentUser(JSON.parse(user));
        } catch (error) {
          console.error("Error parsing user data:", error);
          localStorage.removeItem("chat-user");
        }
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  // Signup function
  const signup = async (fullName, email, password) => {
    try {
      const response = await axios.post("/users/signup", {
        fullName,
        email,
        password,
      });

      if (response.data.success) {
        const userData = response.data.data.user;
        setCurrentUser(userData);
        localStorage.setItem("chat-user", JSON.stringify(userData));
        return { success: true };
      }
    } catch (error) {
      console.error("Signup error:", error);
      return {
        success: false,
        message: error.response?.data?.message || "Signup failed",
      };
    }
  };

  // Login function
  const login = async (email, password) => {
    try {
      const response = await axios.post("/users/login", {
        email,
        password,
      });

      if (response.data.success) {
        const userData = response.data.data.user;
        setCurrentUser(userData);
        localStorage.setItem("chat-user", JSON.stringify(userData));
        return { success: true };
      }
    } catch (error) {
      console.error("Login error:", error);
      return {
        success: false,
        message: error.response?.data?.message || "Login failed",
      };
    }
  };

  // Logout function
  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem("chat-user");
  };

  // Update profile
  const updateProfile = async (profileData) => {
    try {
      // You'll need to create this endpoint in backend
      const response = await axios.put("/users/update-profile", profileData);

      if (response.data.success) {
        const updatedUser = response.data.data.user;
        setCurrentUser(updatedUser);
        localStorage.setItem("chat-user", JSON.stringify(updatedUser));
        return { success: true };
      }
    } catch (error) {
      console.error("Update profile error:", error);
      return {
        success: false,
        message: error.response?.data?.message || "Update failed",
      };
    }
  };

  const value = {
    currentUser,
    loading,
    signup,
    login,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
