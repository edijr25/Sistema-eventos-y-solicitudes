import { useEffect, useState, useRef, useCallback } from "react";
import { getNotificaciones, marcarLeida, marcarTodasLeidas } from "../../api/notificaciones.api";
import Icon from "../ui/Icon";
import Button from "../ui/Button";

const POLL_MS = 20000; // REFRESCAR notificaciones cada 20s

const TIPO_LABEL = {
  sla: "Vencimiento SLA",
  estado: "Cambio de estado",
  aprobacion: "Aprobación",
};

const TIPO_ICON = {
  sla: "alert",
  estado: "flow",
  aprobacion: "check",
};

/**
 * Campanita de notificaciones (NOT-2): badge de no leídas + panel
 * con lista, marcar leída y marcar todas. Polling cada 20s.
 */
export default function Campanita() {
  const [items, setItems] = useState([]);
  const [noLeidas, setNoLeidas] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState("");
  const containerRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const data = await getNotificaciones();
      setItems(data.items || []);
      setNoLeidas(data.no_leidas || 0);
    } catch (err) {
      setError("No se pudieron cargar las notificaciones.");
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, POLL_MS);
    return () => clearInterval(timer);
  }, [load]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleOpen = () => {
    setIsOpen((prev) => !prev);
    if (!isOpen) load();
  };

  const handleLeida = async (id) => {
    try {
      await marcarLeida(id);
      await load();
    } catch (err) {
      setError("No se pudo actualizar la notificación.");
    }
  };

  const handleTodas = async () => {
    try {
      await marcarTodasLeidas();
      await load();
    } catch (err) {
      setError("No se pudieron marcar las notificaciones.");
    }
  };

  const formatFecha = (fecha) =>
    new Date(fecha).toLocaleDateString("es-AR", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <div ref={containerRef} className="relative">
      <button
        onClick={handleOpen}
        className="relative rounded-md p-2 text-muted transition-colors hover:bg-surface-alt hover:text-ink"
        aria-label="Notificaciones"
      >
        <Icon name="bell" size={20} />
        {noLeidas > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-[11px] font-bold text-white">
            {noLeidas > 99 ? "99+" : noLeidas}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 z-40 mt-2 w-80 overflow-hidden rounded-lg border border-line bg-surface shadow-lg">
          <header className="flex items-center justify-between border-b border-line bg-surface-alt px-3 py-2">
            <h3 className="text-sm font-semibold text-ink">Notificaciones</h3>
            {noLeidas > 0 && (
              <Button size="sm" variant="ghost" onClick={handleTodas}>
                Marcar todas
              </Button>
            )}
          </header>

          <div className="max-h-80 overflow-y-auto">
            {error && <p className="px-3 py-2 text-xs text-danger">{error}</p>}
            {items.length === 0 ? (
              <p className="px-3 py-6 text-center text-sm text-muted">
                Sin notificaciones por ahora.
              </p>
            ) : (
              <ul className="divide-y divide-line">
                {items.map((n) => (
                  <li
                    key={n.id}
                    className={`flex cursor-pointer items-start gap-2 px-3 py-2.5 transition-colors hover:bg-surface-alt ${n.leida ? "opacity-70" : ""}`}
                    onClick={() => !n.leida && handleLeida(n.id)}
                    title={n.leida ? n.detalle : "Marcar como leída"}
                  >
                    <Icon
                      name={TIPO_ICON[n.tipo] || "bell"}
                      size={16}
                      className={`mt-0.5 shrink-0 ${n.tipo === "sla" ? "text-danger" : "text-muted"}`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm leading-snug text-ink">{n.detalle}</p>
                      <p className="mt-0.5 text-xs text-muted">
                        {n.titulo} · {TIPO_LABEL[n.tipo] || n.tipo} · {formatFecha(n.fecha)}
                      </p>
                    </div>
                    {!n.leida && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-info" />}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}