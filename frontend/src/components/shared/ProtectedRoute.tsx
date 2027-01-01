import { Suspense } from "react";
import AdminLayout from "../../clinic/AdminLayout";
import { canVisit, home } from "../../clinic/access";
import { Navigate, useLocation } from "react-router-dom";
import type { JSX } from "react";
import AccessDenied from "./AccessDenied";

interface ProtectedRouteProps {
  children: JSX.Element;
  requiredRole?: "admin" | "patient" | "user";
}

const ProtectedRoute = ({ children, requiredRole }: ProtectedRouteProps) => {
  const { pathname } = useLocation();
  const token = sessionStorage.getItem("token");
  const usertype = sessionStorage.getItem("userType");
  if (!token || !usertype) {
    return <Navigate to="/login" replace />;
  }

  if (pathname === "/admin-dashboard" && home(usertype) !== pathname)
    return <Navigate to={home(usertype)} replace />;
  if (
    requiredRole &&
    usertype !== requiredRole &&
    !canVisit(pathname, usertype)
  ) {
    return <AccessDenied />;
  }

  return (
    <AdminLayout>
      <Suspense
        fallback={
          <div role="status" className="admin-panel">
            Loading…
          </div>
        }
      >
        {children}
      </Suspense>
    </AdminLayout>
  );
};

export default ProtectedRoute;
