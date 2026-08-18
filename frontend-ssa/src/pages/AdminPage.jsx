import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import AdminDashboard from "../features/admin/AdminDashboard";
import AdminEmpresas from "../features/admin/AdminEmpresas";
import AdminAuditoria from "../features/admin/AdminAuditoria";
import AdminFlujos from "../features/admin/AdminFlujos";

const TABS = [
  { key: "dashboard", label: "Dashboard" },
  { key: "empresas", label: "Empresas" },
  { key: "flujos", label: "Flujos de aprobación" },
  { key: "auditoria", label: "Auditoría" },
];

export default function AdminPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState("dashboard");

  // Defensa extra: la ruta ya está protegida con allowedRoles=["superadmin"],
  // pero si por algún motivo se alcanza con otro rol, no se muestra nada sensible.
  if (user?.rol !== "superadmin") {
    return (
      <p className="text-sm text-danger">
        Acceso denegado: solo el superadmin puede ver esta sección.
      </p>
    );
  }

  return (
    <div>
      <div className="mb-6 border-l-4 border-violet pl-4">
        <h1 className="font-display text-2xl font-semibold uppercase tracking-wide text-ink">
          Panel de administración
        </h1>
        <p className="text-sm text-muted">
          Gestión global de empresas, licencias y usuarios
        </p>
      </div>

      <div className="mb-6 flex gap-1 rounded-lg border border-line bg-surface p-1">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
              tab === t.key
                ? "bg-violet text-violet-ink"
                : "text-ink hover:bg-surface-alt"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "dashboard" && <AdminDashboard />}
      {tab === "empresas" && <AdminEmpresas />}
      {tab === "flujos" && <AdminFlujos />}
      {tab === "auditoria" && <AdminAuditoria />}
    </div>
  );
}