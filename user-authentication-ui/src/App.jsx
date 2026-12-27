import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import AdminDashboardPage from "./pages/AdminDashboardPage"
import UsersPage from "./pages/UsersPage"
import HomePage from "./pages/HomePage";
import PostDetailPage from "./pages/PostDetailPage";
import ProfilePage from "./pages/ProfilePage";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/" element={<PrivateRoute> <AdminDashboardPage /></PrivateRoute>} />
          <Route path="/users" element={<PrivateRoute> <UsersPage /></PrivateRoute>} />
          <Route path="/posts" element={<PrivateRoute> <HomePage /></PrivateRoute>} />
          <Route path="/posts/:id" element={<PrivateRoute> <PostDetailPage /></PrivateRoute>} />
          <Route path="/profile" element={<PrivateRoute> <ProfilePage /></PrivateRoute>} />
          <Route path="/*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}