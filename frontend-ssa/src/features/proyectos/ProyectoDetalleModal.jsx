import { useEffect, useState } from "react";
import {
  getComentariosProyecto,
  crearComentarioProyecto,
  actualizarProyecto,
} from "../../api/proyectos.api";
import { EstadoProyectoBadge } from "./ProyectoBadges";
import Modal from "../../components/ui/Modal";
import Button from "../../components/ui/Button";
import { Textarea } from "../../components/ui/Input";
import AdjuntosSection from "../../components/Adjuntos/AdjuntosSection";

/**
 * Modal controlado de detalle estilo ticketera para proyectos. El padre
 * decide cuándo mostrarlo (`open`) y qué hacer al cerrar (`onClose`). Los
 * avances se cargan al abrir y los nuevos se agregan al final del hilo sin
 * re-fetch. Al cambiar el estado notifica al padre con el proyecto
 * actualizado (`onEstadoChange`) para mantener la lista sincronizada.
 */
const ACCIONES_POR_ESTADO = {
  pendiente: [{ estado: "en_progreso", label: "Marcar en progreso", variant: "success" }],
  en_progreso: [
    { estado: "completado", label: "Marcar completado", variant: "success" },
    { estado: "cancelado", label: "Cancelar proyecto", variant: "danger" },
  ],
  cancelado: [{ estado: "pendiente", label: "Reabrir", variant: "info" }],
};

export default function ProyectoDetalleModal({ proyecto, open, onClose, onEstadoChange }) {
  const [proyectoActual, setProyectoActual] = useState(null);
  const [comentarios, setComentarios] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [contenido, setContenido] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (open && proyecto) setProyectoActual(proyecto);
  }, [open, proyecto]);

  const proyectoId = proyectoActual?.id;

  useEffect(() => {
    if (!open || !proyectoId) return;

    let active = true;
    setIsLoading(true);
    setLoadError("");
    setApiError("");

    getComentariosProyecto(proyectoId)
      .then((data) => {
        if (active) setComentarios(data);
      })
      .catch(() => {
        if (active) setLoadError("No se pudieron cargar los avances. Reintentá más tarde.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [open, proyectoId]);

  if (!open || !proyectoActual) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");

    if (!contenido.trim()) return;

    setIsSubmitting(true);
    try {
      const creado = await crearComentarioProyecto(proyectoActual.id, contenido.trim());
      // Append al final del hilo: no re-fetch para no perder el scroll.
      setComentarios((prev) => [...prev, creado]);
      setContenido("");
    } catch (err) {
      setApiError(
        err?.response?.data?.message || "No se pudo enviar el avance. Intentá nuevamente."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEstado = async (estado) => {
    setIsUpdating(true);
    setApiError("");
    try {
      const updated = await actualizarProyecto(proyectoActual.id, { estado });
      setProyectoActual(updated);
      onEstadoChange?.(updated);
    } catch (err) {
      setApiError(
        err?.response?.data?.message || "No se pudo actualizar el proyecto. Intentá nuevamente."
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

  const acciones = ACCIONES_POR_ESTADO[proyectoActual.estado] || [];

  return (
    <Modal open={open} onClose={onClose} title="Detalle del proyecto" size="lg">
      <div className="mb-6 rounded-lg border border-line bg-surface-alt p-4">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <EstadoProyectoBadge estado={proyectoActual.estado} />
        </div>
        <p className="text-base font-semibold text-ink">{proyectoActual.titulo}</p>
        <p className="mt-1 font-mono text-xs text-muted">
          Responsable: {proyectoActual.responsable} · Creado:{" "}
          {new Date(proyectoActual.fecha).toLocaleDateString("es-AR")} · Fecha límite:{" "}
          {proyectoActual.fecha_limite
            ? new Date(proyectoActual.fecha_limite).toLocaleDateString("es-AR")
            : "Sin fecha límite"}
        </p>
        <p className="mt-2 text-sm text-ink">{proyectoActual.descripcion}</p>

        {acciones.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {acciones.map((accion) => (
              <Button
                key={accion.estado}
                variant={accion.variant}
                onClick={() => handleEstado(accion.estado)}
                disabled={isUpdating}
              >
                {isUpdating ? "Procesando…" : accion.label}
              </Button>
            ))}
          </div>
        )}
      </div>

      <div className="mb-6 border-t border-line pt-4">
        <AdjuntosSection entidadTipo="proyectos" entidadId={proyectoActual.id} />
      </div>

      <h3 className="mb-3 font-display text-lg font-semibold uppercase tracking-wide text-ink">
        Avances ({comentarios.length})
      </h3>

      {isLoading ? (
        <p className="text-sm text-muted">Cargando avances…</p>
      ) : loadError ? (
        <p className="text-sm text-danger">{loadError}</p>
      ) : (
        <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
          {comentarios.length === 0 ? (
            <p className="text-sm text-muted">
              Sin avances todavía. Comentá el primero.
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
          placeholder="Escribí un avance del proyecto…"
        />
        {apiError && <p className="mt-1 text-xs text-danger">{apiError}</p>}
        <div className="mt-2 flex justify-end">
          <Button type="submit" variant="success" disabled={isSubmitting || !contenido.trim()}>
            {isSubmitting ? "Enviando…" : "Comentar avance"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}