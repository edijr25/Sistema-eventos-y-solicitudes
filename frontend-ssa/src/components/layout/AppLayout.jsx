import { Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Sidebar from "./Sidebar";
import Campanita from "../notificaciones/Campanita";

/**
 * Layout raíz para todas las rutas autenticadas.
 * Se monta una sola vez y renderiza la vista activa vía <Outlet />,
 * evitando remontar el Sidebar en cada cambio de ruta.
 * La campanita de notificaciones vive en el header de empresa
 * (el superadmin es rol global y no recibe notificaciones).
 */
export default function AppLayout() {
  const { user } = useAuth();
  const esSuperadmin = user?.rol === "superadmin";

  return (
    <div className="flex min-h-screen bg-app text-ink">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        {!esSuperadmin && (
          <header className="flex items-center justify-end border-b border-line bg-surface px-6 py-2">
            <Campanita />
          </header>
        )}
        <main className="flex-1 overflow-y-auto p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
