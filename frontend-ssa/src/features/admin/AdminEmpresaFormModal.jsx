import { useState } from "react";
import { crearEmpresa, actualizarEmpresa } from "../../api/admin.api";
import Modal from "../../components/ui/Modal";
import Button from "../../components/ui/Button";
import { Input, Select } from "../../components/ui/Input";

const PLANES = ["basico", "pro"];
const ESTADOS = ["activa", "inactiva"];

/**
 * Modal controlado para crear o editar una empresa.
 * - `empresa` null → modo creación (estado fijo "activa").
 * - `empresa` con datos → modo edición (estado editable).
 * Después de guardar se llama `onSaved()` para que el padre re-fetchee la lista.
 */
export default function AdminEmpresaFormModal({ open, onClose, onSaved, empresa }) {
  const isEditing = !!empresa;

  const [form, setForm] = useState(() => ({
    nombre: empresa?.nombre ?? "",
    plan: empresa?.plan ?? "basico",
    estado: empresa?.estado ?? "activa",
    licencia_vencimiento: empresa?.licencia_vencimiento
      ? new Date(empresa.licencia_vencimiento).toISOString().slice(0, 10)
      : "",
  }));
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
    if (!form.nombre.trim()) {
      nextErrors.nombre = "El nombre es obligatorio.";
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
      const licencia_vencimiento = form.licencia_vencimiento || null;
      if (isEditing) {
        await actualizarEmpresa(empresa.id, {
          nombre: form.nombre,
          plan: form.plan,
          estado: form.estado,
          licencia_vencimiento,
        });
      } else {
        await crearEmpresa({
          nombre: form.nombre,
          plan: form.plan,
          licencia_vencimiento,
        });
      }
      onSaved?.();
      onClose();
    } catch (err) {
      setApiError(
        err?.response?.data?.message || "No se pudo guardar la empresa. Intentá nuevamente."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={isEditing ? "Editar empresa" : "Nueva empresa"}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-ink">Nombre</label>
          <Input
            type="text"
            value={form.nombre}
            onChange={handleChange("nombre")}
            invalid={!!errors.nombre}
            placeholder="Nombre de la empresa"
          />
          {errors.nombre && <p className="mt-1 text-xs text-danger">{errors.nombre}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-ink">Plan</label>
          <Select value={form.plan} onChange={handleChange("plan")}>
            {PLANES.map((p) => (
              <option key={p} value={p} className="capitalize">
                {p}
              </option>
            ))}
          </Select>
        </div>

        {isEditing && (
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Estado</label>
            <Select value={form.estado} onChange={handleChange("estado")}>
              {ESTADOS.map((e) => (
                <option key={e} value={e} className="capitalize">
                  {e}
                </option>
              ))}
            </Select>
          </div>
        )}

        <div>
          <label className="mb-1 block text-sm font-medium text-ink">
            Vencimiento de licencia
          </label>
          <Input
            type="date"
            value={form.licencia_vencimiento}
            onChange={handleChange("licencia_vencimiento")}
          />
        </div>

        {apiError && <p className="text-sm text-danger">{apiError}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="violet" disabled={isSubmitting}>
            {isSubmitting ? "Guardando…" : "Guardar"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}