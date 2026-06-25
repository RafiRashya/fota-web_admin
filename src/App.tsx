import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import AppLayout from "./components/layout/AppLayout";
import FotaPage from "./pages/FotaPage";
import OtaLogsPage from "./pages/OtaLogsPage";
import FirmwareLibraryPage from "./pages/FirmwareLibraryPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import OverviewPage from "./pages/OverviewPage";
import UserManagementPage from "./pages/UserManagementPage";
import NodesPage from "./pages/NodesPage";
import DeviceManagementPage from "./pages/DeviceManagementPage";
import ForbiddenPage from "./pages/ForbiddenPage";

export default function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        {/* Accessible by both USER and ADMIN */}
        <Route index element={<Navigate to="overview" replace />} />
        <Route path="overview" element={<OverviewPage />} />
        <Route path="nodes" element={<NodesPage />} />

        {/* ADMIN Only */}
        <Route
          path="fota"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <FotaPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="ota-logs"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <OtaLogsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="firmware-library"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <FirmwareLibraryPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="users"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <UserManagementPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="devices"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <DeviceManagementPage />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Forbidden Page */}
      <Route path="/forbidden" element={<ForbiddenPage />} />

      {/* Catch All */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
