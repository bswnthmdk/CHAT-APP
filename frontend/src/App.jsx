import { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "./store/hooks";
import { initializeAuth } from "./store/slices/authSlice";
import { initializeSocket, disconnectSocket } from "./services/socketService";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import ProfileSettings from "./pages/ProfileSettings";
import "./App.css";

const App = () => {
  const dispatch = useAppDispatch();
  const { user, loading, isAuthenticated } = useAppSelector(
    (state) => state.auth
  );

  // Initialize auth and socket on mount
  useEffect(() => {
    dispatch(initializeAuth());
  }, [dispatch]);

  // Initialize socket when user logs in
  useEffect(() => {
    if (isAuthenticated && user?._id) {
      console.log("Initializing socket for user:", user._id);
      initializeSocket(user._id);
    }

    return () => {
      if (!isAuthenticated) {
        disconnectSocket();
      }
    };
  }, [isAuthenticated, user]);

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/"
        element={isAuthenticated ? <HomePage /> : <Navigate to="/login" />}
      />
      <Route
        path="/login"
        element={!isAuthenticated ? <LoginPage /> : <Navigate to="/" />}
      />
      <Route
        path="/profile"
        element={
          isAuthenticated ? <ProfileSettings /> : <Navigate to="/login" />
        }
      />
    </Routes>
  );
};

export default App;
