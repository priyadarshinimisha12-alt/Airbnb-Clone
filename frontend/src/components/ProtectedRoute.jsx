import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({
  children,
  allowedRoles,
  unauthenticatedRedirect = "/login",
  unauthorizedRedirect = "/",
}) => {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Navigate
        to={unauthenticatedRedirect}
        state={{ from: location }}
        replace
      />
    );
  }

  const userRole = user?.role || "customer";
  if (allowedRoles && !allowedRoles.includes(userRole)) {
    return <Navigate to={unauthorizedRedirect} replace />;
  }

  return children;
};

export default ProtectedRoute;
