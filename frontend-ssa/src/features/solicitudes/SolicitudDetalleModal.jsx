import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  getComentariosSolicitud,
  crearComentarioSolicitud,
  aprobarSolicitud,
  rechazarSolicitud,
  actualizarSolicitudPaso,
} from "../../api/solicitudes.api";
import { EstadoSolicitudBadge, PrioridadBadge } from "./SolicitudBadges";
import Modal from "../../components/ui/Modal";
import Button from "../../components/ui/Button";
import { Textarea } from "../../components/ui/Input";
import Badge from "../../components/ui/Badge";
import AdjuntosSection from "../../components/Adjuntos/AdjuntosSection";

const ESTADO_LABEL = {
  aprobada: "Aprobar",
  rechazada: "Rechazar",
};

/**
 * Modal controlado de detalle estilo ticketera para solicitudes. El padre
 * decide cuándo mostrarlo (`open`) y qué hacer al cerrar (`onClose`). Los
 * comentarios se cargan al abrir y los nuevos se agregan al final del hilo
 * sin re-fetch. Al aprobar/rechazar notifica al padre con la solicitud
 * actualizada (`onEstadoChange`) para mantener la lista sincronizada.
 *
 * Si la empresa tiene flujo de aprobación (`flujos`), los botones se
 * derivan del paso activo (rol + aprobador + orden) y el historial de
 * aprobaciones se muestra en pantalla (APF-2/APF-5).
 */
export default function SolicitudDetalleModal({ solicitud, open, onClose, onEstadoChange, flujos = [] }) {
  const { user } = useAuth();
  const [solicitudActual, setSolicitudActual] = useState(null);
  const [comentarios, setComentarios] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [contenido, setContenido] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (open && solicitud) setSolicitudActual(solicitud);
  }, [open, solicitud]);

  const solicitudId = solicitudActual?.id;

  useEffect(() => {
    if (!open || !solicitudId) return;

    let active = true;
    setIsLoading(true);
    setLoadError("");
    setApiError("");

    getComentariosSolicitud(solicitudId)
      .then((data) => {
        if (active) setComentarios(data);
      })
      .catch(() => {
        if (active) setLoadError("No se pudieron cargar los comentarios. Reintentá más tarde.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [open, solicitudId]);

  if (!open || !solicitudActual) return null;

  const pasoActivo = flujos.find((p) => p.orden === (solicitudActual.paso_actual || 1));
  const puedeEjecutarPaso =
    solicitudActual.estado === "pendiente" &&
    pasoActivo &&
    user?.rol === pasoActivo.rol_requerido &&
    (!pasoActivo.aprobador_id || user?.id === pasoActivo.aprobador_id);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");

    if (!contenido.trim()) return;

    setIsSubmitting(true);
    try {
      const creado = await crearComentarioSolicitud(solicitudActual.id, contenido.trim());
      // Append al final del hilo: no re-fetch para no perder el scroll.
      setComentarios((prev) => [...prev, creado]);
      setContenido("");
    } catch (err) {
      setApiError(
        err?.response?.data?.message || "No se pudo enviar el comentario. Intentá nuevamente."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEstado = async (accion) => {
    setIsUpdating(true);
    setApiError("");
    try {
      const updated =
        accion === "aprobar"
          ? await aprobarSolicitud(solicitudActual.id)
          : await rechazarSolicitud(solicitudActual.id);
      setSolicitudActual(updated);
      onEstadoChange?.(updated);
      onClose();
    } catch (err) {
      setApiError(
        err?.response?.data?.message || "No se pudo actualizar la solicitud. Intentá nuevamente."
      );
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAvanzarPaso = async () => {
    setIsUpdating(true);
    setApiError("");
    try {
      const updated = await actualizarSolicitudPaso(solicitudActual.id, {
        estado: pasoActivo.estado_destino,
      });
      setSolicitudActual(updated);
      onEstadoChange?.(updated);
      if (updated.estado !== "pendiente") onClose();
    } catch (err) {
      setApiError(
        err?.response?.data?.message || "No se pudo avanzar el flujo. Intentá nuevamente."
      );
    } finally {
      setIsUpdating(false);
    }
  };

  const formatFecha = (fecha) =>
    new Date(fecha).toLocaleDateString("es-AR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const historial = solicitudActual.historial_aprobaciones || [];

  return (
    <Modal open={open} onClose={onClose} title="Detalle de la solicitud" size="lg">
      <div className="mb-6 rounded-lg border border-line bg-surface-alt p-4">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <EstadoSolicitudBadge estado={solicitudActual.estado} />
          <PrioridadBadge prioridad={solicitudActual.prioridad} />
          {flujos.length > 0 && solicitudActual.estado === "pendiente" && (
            <Badge variant="info">
              {pasoActivo ? `Paso ${pasoActivo.orden}` : `Paso ${solicitudActual.paso_actual || 1}`}
            </Badge>
          )}
        </div>
        <p className="text-base font-semibold text-ink">{solicitudActual.titulo}</p>
        <p className="mt-1 font-mono text-xs text-muted">
          {solicitudActual.tipo} · {solicitudActual.solicitante} ·{" "}
          {new Date(solicitudActual.fecha).toLocaleDateString("es-AR")}
        </p>
        <p className="mt-2 text-sm text-ink">{solicitudActual.descripcion}</p>
        {solicitudActual.estado !== "pendiente" && solicitudActual.revisado_por && (
          <p className="mt-2 font-mono text-xs text-muted">
            Revisado por: {solicitudActual.revisado_por}
            {solicitudActual.revisado_en
              ? ` · ${formatFecha(solicitudActual.revisado_en)}`
              : ""}
          </p>
        )}
        {solicitudActual.estado === "pendiente" && (
          <div className="mt-3 flex flex-wrap gap-2">
            {flujos.length === 0 ? (
              <>
                <Button variant="success" onClick={() => handleEstado("aprobar")} disabled={isUpdating}>
                  {isUpdating ? "Procesando…" : "Aprobar"}
                </Button>
                <Button variant="danger" onClick={() => handleEstado("rechazar")} disabled={isUpdating}>
                  {isUpdating ? "Procesando…" : "Rechazar"}
                </Button>
              </>
            ) : pasoActivo ? (
              puedeEjecutarPaso ? (
                <Button variant="info" onClick={handleAvanzarPaso} disabled={isUpdating}>
                  {isUpdating
                    ? "Procesando…"
                    : ESTADO_LABEL[pasoActivo.estado_destino] || `Avanzar a "${pasoActivo.estado_destino}"`}
                </Button>
              ) : (
                <p className="text-sm text-muted">
                  Paso {pasoActivo.orden}: esperando acción de rol{" "}
                  <span className="font-mono">{pasoActivo.rol_requerido}</span>
                  {pasoActivo.aprobador_id ? ` (usuario #${pasoActivo.aprobador_id})` : ""}
                </p>
              )
            ) : (
              <p className="text-sm text-muted">
                Flujo en estado intermedio (paso {solicitudActual.paso_actual}).
              </p>
            )}
          </div>
        )}
      </div>

      {historial.length > 0 && (
        <div className="mb-6 border-t border-line pt-4">
          <h3 className="mb-3 font-display text-lg font-semibold uppercase tracking-wide text-ink">
            Historial de aprobaciones
          </h3>
          <div className="space-y-2">
            {historial.map((h, idx) => (
              <div key={idx} className="rounded-lg border border-line bg-surface p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-medium text-ink">
                    Paso {h.paso_orden} · {h.estado_destino}
                  </span>
                  <span className="font-mono text-xs text-muted">{formatFecha(h.fecha)}</span>
                </div>
                <p className="mt-1 text-xs text-muted">
                  {h.aprobador} ({h.rol}) · {h.accion}
                </p>
                {h.comentario && <p className="mt-1 text-sm text-ink">{h.comentario}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mb-6 border-t border-line pt-4">
        <AdjuntosSection entidadTipo="solicitudes" entidadId={solicitudActual.id} />
      </div>

      <h3 className="mb-3 font-display text-lg font-semibold uppercase tracking-wide text-ink">
        Comentarios ({comentarios.length})
      </h3>

      {isLoading ? (
        <p className="text-sm text-muted">Cargando comentarios…</p>
      ) : loadError ? (
        <p className="text-sm text-danger">{loadError}</p>
      ) : (
        <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
          {comentarios.length === 0 ? (
            <p className="text-sm text-muted">
              Sin comentarios todavía. Sé el primero en comentar.
            </p>
          ) : (
            comentarios.map((c) => (
              <div key={c.id} className="rounded-lg border border-line bg-surface p-3">
                <div className="mb-1 flex items-baseline justify-between gap-2">
                  <span className="text-sm font-medium text-ink">{c.autor}</span>
                  <span className="font-mono text-xs text-muted">{formatFecha(c.fecha)}</span>
                </div>
                <p className="text-sm text-ink">{c.contenido}</p>
              </div>
            ))
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-4">
        <Textarea
          value={contenido}
          onChange={(e) => {
            setContenido(e.target.value);
            setApiError("");
          }}
          rows={2}
          placeholder="Escribí un comentario…"
        />
        {apiError && <p className="mt-1 text-xs text-danger">{apiError}</p>}
        <div className="mt-2 flex justify-end">
          <Button type="submit" variant="info" disabled={isSubmitting || !contenido.trim()}>
            {isSubmitting ? "Enviando…" : "Comentar"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}