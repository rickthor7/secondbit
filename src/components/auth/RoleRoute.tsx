import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { getRoleHomePath, useAuth } from "@/hooks/useAuth";
import type { UserRole } from "@/types";

interface RoleRouteProps {
  allowedRoles: UserRole[];
  children: ReactNode;
}

export default function RoleRoute({ allowedRoles, children }: RoleRouteProps) {
  const { loading, isAuthenticated, role } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div
        style={{
          minHeight: "70vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 12,
          color: "var(--muted)",
          backgroundColor: "var(--surface)",
        }}
      >
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: "50%",
            border: "3px solid var(--border)",
            borderTopColor: "var(--primary)",
            animation: "spin 0.8s linear infinite",
          }}
        />
        <span style={{ fontSize: 13.5, fontWeight: 500 }}>Memverifikasi sesi & hak akses...</span>
      </div>
    );
  }

  if (!isAuthenticated || !role) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (!allowedRoles.includes(role)) {
    return <Navigate to={getRoleHomePath(role)} replace />;
  }

  return <>{children}</>;
}
