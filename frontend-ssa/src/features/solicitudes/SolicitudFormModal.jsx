import { useState } from "react";
import { crearSolicitud } from "../../api/solicitudes.api";
import Modal from "../../components/ui/Modal";
import Button from "../../components/ui/Button";
import { Input, Select, Textarea } from "../../components/ui/Input";

const TIPOS = ["Mantenimiento", "Capacitación", "Equipamiento", "Permiso de trabajo"];
const PRIORIDADES = ["baja", "media", "alta"];

const initialForm = {
  titulo: "",
  tipo: "Mantenimiento",
  descripcion: "",
  prioridad: "media",
};

/**
 * Modal controlado. El padre decide cuándo se muestra (prop `open`) y
 * qué hacer al cerrar/crear (`onClose`, `onCreated`), para que este
 * componente se mantenga desacoplado del estado de la lista.
 * El solicitante, estado y empresa_id los asigna el backend desde el JWT.
 */
export default function SolicitudFormModal({ open, onClose, onCreated }) {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");

  if (!open) return null;

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.titulo.trim()) {
      nextErrors.titulo = "El título es obligatorio.";
    }
    if (!form.descripcion.trim()) {
      nextErrors.descripcion = "La descripción es obligatoria.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      // empresa_id y solicitante NO se envían: el backend los asigna desde el JWT.
      const created = await crearSolicitud(form);
      onCreated?.(created);
      setForm(initialForm);
      onClose();
    } catch (err) {
      setApiError(
        err?.response?.data?.message || "No se pudo crear la solicitud. Intentá nuevamente."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Nueva solicitud">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-ink">Título</label>
          <Input
            type="text"
            value={form.titulo}
            onChange={handleChange("titulo")}
            invalid={!!errors.titulo}
            placeholder="Título de la solicitud"
          />
          {errors.titulo && <p className="mt-1 text-xs text-danger">{errors.titulo}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-ink">Tipo</label>
          <Select value={form.tipo} onChange={handleChange("tipo")}>
            {TIPOS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-ink">Prioridad</label>
          <Select value={form.prioridad} onChange={handleChange("prioridad")}>
            {PRIORIDADES.map((p) => (
              <option key={p} value={p} className="capitalize">
                {p}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-ink">Descripción</label>
          <Textarea
            value={form.descripcion}
            onChange={handleChange("descripcion")}
            rows={4}
            invalid={!!errors.descripcion}
            placeholder="Describí el motivo de la solicitud"
          />
          {errors.descripcion && (
            <p className="mt-1 text-xs text-danger">{errors.descripcion}</p>
          )}
        </div>

        {apiError && <p className="text-sm text-danger">{apiError}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="info" disabled={isSubmitting}>
            {isSubmitting ? "Guardando…" : "Guardar"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}