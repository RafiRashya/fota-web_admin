import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import type { UserProfile } from "../../types/api";

type ProtectedRouteProps = {
  children: JSX.Element;
  allowedRoles?: UserProfile["role"][];
};

export default function ProtectedRoute({
  children,
  allowedRoles = ["ADMIN", "USER"]
}: ProtectedRouteProps) {
  const location = useLocation();
  const { isAuthenticated, user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="loading loading-spinner loading-lg" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard/overview" replace />;
  }

  return children;
}
