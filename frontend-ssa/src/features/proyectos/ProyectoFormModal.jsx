import { useState } from "react";
import { crearProyecto } from "../../api/proyectos.api";
import Modal from "../../components/ui/Modal";
import Button from "../../components/ui/Button";
import { Input, Textarea } from "../../components/ui/Input";

const initialForm = {
  titulo: "",
  descripcion: "",
  fecha_limite: "",
};

/**
 * Modal controlado. El padre decide cuándo se muestra (prop `open`) y
 * qué hacer al cerrar/crear (`onClose`, `onCreated`), para que este
 * componente se mantenga desacoplado del estado de la lista.
 * El estado, responsable y empresa_id los asigna el backend desde el JWT.
 */
export default function ProyectoFormModal({ open, onClose, onCreated }) {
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
      // empresa_id y estado NO se envían: el backend los asigna desde el JWT.
      // fecha_limite solo se envía si el usuario eligió una fecha.
      const payload = {
        titulo: form.titulo,
        descripcion: form.descripcion,
        ...(form.fecha_limite ? { fecha_limite: form.fecha_limite } : {}),
      };
      const created = await crearProyecto(payload);
      onCreated?.(created);
      setForm(initialForm);
      onClose();
    } catch (err) {
      setApiError(
        err?.response?.data?.message || "No se pudo crear el proyecto. Intentá nuevamente."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Nuevo proyecto">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-ink">Título</label>
          <Input
            type="text"
            value={form.titulo}
            onChange={handleChange("titulo")}
            invalid={!!errors.titulo}
            placeholder="Título del proyecto"
          />
          {errors.titulo && <p className="mt-1 text-xs text-danger">{errors.titulo}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-ink">Descripción</label>
          <Textarea
            value={form.descripcion}
            onChange={handleChange("descripcion")}
            rows={4}
            invalid={!!errors.descripcion}
            placeholder="Describí las tareas a realizar"
          />
          {errors.descripcion && (
            <p className="mt-1 text-xs text-danger">{errors.descripcion}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-ink">Fecha límite</label>
          <Input
            type="date"
            value={form.fecha_limite}
            onChange={handleChange("fecha_limite")}
          />
        </div>

        {apiError && <p className="text-sm text-danger">{apiError}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="success" disabled={isSubmitting}>
            {isSubmitting ? "Guardando…" : "Guardar"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}