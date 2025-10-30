import { Routes, Route, Navigate } from "react-router-dom";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import ProfileSettings from "./pages/ProfileSettings";
import { useAuth } from "./context/AuthContext";
import "./App.css";

const App = () => {
  const { currentUser, loading } = useAuth();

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
        element={currentUser ? <HomePage /> : <Navigate to="/login" />}
      />
      <Route
        path="/login"
        element={!currentUser ? <LoginPage /> : <Navigate to="/" />}
      />
      <Route
        path="/profile"
        element={currentUser ? <ProfileSettings /> : <Navigate to="/login" />}
      />
    </Routes>
  );
};

export default App;
