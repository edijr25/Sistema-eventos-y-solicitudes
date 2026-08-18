import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import AppLayout from "./components/layout/AppLayout";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import SucesosPage from "./pages/SucesosPage";
import SolicitudesPage from "./pages/SolicitudesPage";
import ProyectosPage from "./pages/ProyectosPage";
import AdminPage from "./pages/AdminPage";
import AuditoriaPage from "./pages/AuditoriaPage";
import SlaPage from "./pages/SlaPage";
import ReportesPage from "./pages/ReportesPage";

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          {/* Rutas protegidas: requieren JWT válido */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/proyectos" element={<ProyectosPage />} />
              <Route path="/sucesos" element={<SucesosPage />} />
              <Route path="/solicitudes" element={<SolicitudesPage />} />
              <Route path="/reportes" element={<ReportesPage />} />
              <Route path="/sla" element={<SlaPage />} />

              {/* Bitácora de auditoría: solo admin de empresa */}
              <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
                <Route path="/auditoria" element={<AuditoriaPage />} />
              </Route>

              {/* Consola de administración: solo superadmin */}
              <Route element={<ProtectedRoute allowedRoles={["superadmin"]} />}>
                <Route path="/admin" element={<AdminPage />} />
              </Route>
            </Route>
          </Route>

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
