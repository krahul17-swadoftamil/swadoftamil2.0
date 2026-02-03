import { useContext, useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

/**
 * ProtectedRoute
 *
 * - Blocks unauthenticated users
 * - Triggers login modal for customers
 * - Redirects staff to staff login if required
 */
export default function ProtectedRoute({
  children,
  requireStaff = false,
  onAuthRequired,
}) {
  const { isAuthenticated, isStaff, checking } = useContext(AuthContext);
  const location = useLocation();

  /* ================= LOADING STATE ================= */
  if (checking) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  /* ================= NOT AUTHENTICATED ================= */
  if (!isAuthenticated) {
    // Staff route → redirect to staff login page
    if (requireStaff) {
      return (
        <Navigate
          to="/staff/login"
          state={{ from: location }}
          replace
        />
      );
    }

    // Customer route → trigger login modal
    if (onAuthRequired) {
      onAuthRequired();
    }

    // Stay on same page (modal will open)
    return null;
  }

  /* ================= STAFF CHECK ================= */
  if (requireStaff && !isStaff) {
    return <Navigate to="/" replace />;
  }

  /* ================= ACCESS GRANTED ================= */
  return children;
}
