
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function SellerRoute() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (!["SELLER", "ROLE_SELLER", "ADMIN", "ROLE_ADMIN"].includes(
    user.role.toUpperCase()
  )) {
    return <Navigate to="/products" replace />;
  }

  return <Outlet />;
}
