import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import Icon from "../ui/Icon";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: "dashboard" },
  { to: "/proyectos", label: "Proyectos", icon: "proyectos" },
  { to: "/sucesos", label: "Registro de Sucesos", icon: "sucesos" },
  { to: "/solicitudes", label: "Aprobación de Solicitudes", icon: "solicitudes" },
  { to: "/sla", label: "Cumplimiento SLA", icon: "clock" },
  { to: "/reportes", label: "Reportes", icon: "chart" },
];

const AUDITORIA_ITEM = { to: "/auditoria", label: "Auditoría", icon: "audit" };

const ADMIN_ITEM = { to: "/admin", label: "Administración", icon: "admin" };

const linkBaseClasses =
  "flex items-center gap-3 border-l-2 border-transparent px-3 py-2 text-sm font-medium tracking-wide transition-colors";
const linkInactiveClasses = "text-slate-400 hover:bg-sidebar-hover hover:text-slate-200";
const linkActiveClasses = "bg-accent text-carbon border-accent";

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <aside className="flex h-screen w-64 flex-col bg-carbon">
      {/* Firma visual: cinta de peligro */}
      <div className="hazard-stripe h-1.5 w-full shrink-0" />

      <div className="flex h-full flex-1 flex-col overflow-y-auto px-4 py-6">
        <div className="mb-8 px-2">
          <h1 className="font-display text-2xl font-bold uppercase tracking-widest text-slate-100">
            SSA&nbsp;<span className="text-accent">Manager</span>
          </h1>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">
            Seguridad · Salud · Ambiente
          </p>
        </div>

        <nav className="flex flex-1 flex-col gap-1">
          {/* El superadmin es un rol global de plataforma: solo ve la consola de administración.
              El admin de empresa suma la bitácora de auditoría; el usuario común solo navega. */}
          {(user?.rol === "superadmin"
            ? [ADMIN_ITEM]
            : user?.rol === "admin"
              ? [...NAV_ITEMS, AUDITORIA_ITEM]
              : NAV_ITEMS
          ).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `${linkBaseClasses} ${isActive ? linkActiveClasses : linkInactiveClasses}`
              }
            >
              <Icon name={item.icon} className="h-[18px] w-[18px] shrink-0" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto border-t border-sidebar-border pt-4">
          <div className="flex items-center gap-3 px-2">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-slate-200">{user?.nombre}</p>
              <p className="truncate font-mono text-[11px] text-slate-500">{user?.email}</p>
            </div>
            <button
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Activar modo claro" : "Activar modo oscuro"}
              title={theme === "dark" ? "Modo claro" : "Modo oscuro"}
              className="shrink-0 rounded-md p-2 text-slate-400 transition-colors hover:bg-sidebar-hover hover:text-slate-200"
            >
              <Icon name={theme === "dark" ? "sun" : "moon"} className="h-[18px] w-[18px]" />
            </button>
          </div>
          <button
            onClick={logout}
            className="mt-2 flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-slate-400 transition-colors hover:bg-sidebar-hover hover:text-slate-200"
          >
            <Icon name="logout" className="h-[18px] w-[18px]" />
            Cerrar sesión
          </button>
        </div>
      </div>
    </aside>
  );
}