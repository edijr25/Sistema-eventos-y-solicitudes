import { useState } from "react";
import { createSuceso } from "../../api/sucesos.api";
import Modal from "../../components/ui/Modal";
import Button from "../../components/ui/Button";
import { Select, Textarea } from "../../components/ui/Input";

const TIPOS = ["Observación", "Incidente", "Accidente"];
const NIVELES = ["leve", "moderado", "grave"];

const initialForm = {
  tipo: "Observación",
  nivel_gravedad: "leve",
  descripcion: "",
};

/**
 * Modal controlado. El padre decide cuándo se muestra (prop `open`) y
 * qué hacer al cerrar/crear (`onClose`, `onCreated`), para que este
 * componente se mantenga desacoplado del estado de la lista.
 */
export default function SucesoFormModal({ open, onClose, onCreated }) {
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
      // empresa_id NO se envía: el backend lo infiere del JWT.
      const created = await createSuceso(form);
      onCreated?.(created);
      setForm(initialForm);
      onClose();
    } catch (err) {
      setApiError(
        err?.response?.data?.message || "No se pudo registrar el suceso. Intentá nuevamente."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Registrar suceso">
      <form onSubmit={handleSubmit} className="space-y-4">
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
          <label className="mb-1 block text-sm font-medium text-ink">Nivel de gravedad</label>
          <Select value={form.nivel_gravedad} onChange={handleChange("nivel_gravedad")}>
            {NIVELES.map((n) => (
              <option key={n} value={n} className="capitalize">
                {n}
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
            placeholder="Describí qué ocurrió, dónde y cómo"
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
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Guardando…" : "Guardar"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}