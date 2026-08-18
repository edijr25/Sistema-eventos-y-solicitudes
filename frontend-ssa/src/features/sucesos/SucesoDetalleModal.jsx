import { useEffect, useState } from "react";
import { getComentarios, crearComentario } from "../../api/sucesos.api";
import { TipoBadge, GravedadBadge, EstadoSucesoBadge } from "./SucesoBadges";
import Modal from "../../components/ui/Modal";
import Button from "../../components/ui/Button";
import { Textarea } from "../../components/ui/Input";
import AdjuntosSection from "../../components/Adjuntos/AdjuntosSection";

/**
 * Modal controlado de detalle estilo ticketera. El padre decide cuándo
 * mostrarlo (`open`) y qué hacer al cerrar (`onClose`). Los comentarios
 * se cargan al abrir y los nuevos se agregan al final del hilo sin
 * re-fetch, para mantener la conversación fluida.
 */
export default function SucesoDetalleModal({ suceso, open, onClose }) {
  const [comentarios, setComentarios] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [contenido, setContenido] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");

  const sucesoId = suceso?.id;

  useEffect(() => {
    if (!open || !sucesoId) return;

    let active = true;
    setIsLoading(true);
    setLoadError("");
    setApiError("");

    getComentarios(sucesoId)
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
  }, [open, sucesoId]);

  if (!open || !suceso) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");

    if (!contenido.trim()) return;

    setIsSubmitting(true);
    try {
      const creado = await crearComentario(suceso.id, contenido.trim());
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

  const formatFecha = (fecha) =>
    new Date(fecha).toLocaleDateString("es-AR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <Modal open={open} onClose={onClose} title="Detalle del suceso" size="lg">
      <div className="mb-6 rounded-lg border border-line bg-surface-alt p-4">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <TipoBadge tipo={suceso.tipo} />
          <GravedadBadge nivel={suceso.nivel_gravedad} />
          <EstadoSucesoBadge estado={suceso.estado} />
        </div>
        <p className="font-mono text-xs text-muted">
          {new Date(suceso.fecha || suceso.created_at).toLocaleDateString("es-AR")}
        </p>
        <p className="mt-2 text-sm text-ink">{suceso.descripcion}</p>
      </div>

      <div className="mb-6 border-t border-line pt-4">
        <AdjuntosSection entidadTipo="sucesos" entidadId={suceso.id} />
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
          placeholder="Escribí una observación…"
        />
        {apiError && <p className="mt-1 text-xs text-danger">{apiError}</p>}
        <div className="mt-2 flex justify-end">
          <Button type="submit" disabled={isSubmitting || !contenido.trim()}>
            {isSubmitting ? "Enviando…" : "Comentar"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}