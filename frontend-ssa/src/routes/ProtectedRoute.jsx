import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * Envuelve un grupo de rutas y exige sesión activa.
 * Uso en el router:
 *   <Route element={<ProtectedRoute />}>
 *     <Route path="/dashboard" element={<Dashboard />} />
 *   </Route>
 */
export default function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <div className="flex h-screen items-center justify-center text-muted">Cargando sesión…</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Control opcional de roles (ej: solo "supervisor" o "admin" aprueban solicitudes)
  if (allowedRoles && !allowedRoles.includes(user?.rol)) {
    return <Navigate to="/dashboard" replace />;
  }

  // El superadmin es un rol global de plataforma: solo accede a la consola de
  // administración. Si intenta entrar a una ruta de negocio (que filtra por
  // empresa_id y le devolvería vacío), lo redirigimos a /admin.
  if (user?.rol === "superadmin" && !location.pathname.startsWith("/admin")) {
    return <Navigate to="/admin" replace />;
  }

  return <Outlet />;
}
