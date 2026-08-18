import { useEffect, useState } from "react";
import { crearUsuarioAdmin, actualizarUsuarioAdmin, getEmpresasAdmin } from "../../api/admin.api";
import Modal from "../../components/ui/Modal";
import Button from "../../components/ui/Button";
import { Input, Select } from "../../components/ui/Input";

const ROLES = ["usuario", "admin", "superadmin"];

/**
 * Modal controlado para crear o editar un usuario.
 * - `usuario` null → modo creación (password obligatoria).
 * - `usuario` con datos → modo edición (password opcional: vacía = no cambia).
 * - `empresaId` (opcional): preselecciona la empresa. En modo creación la
 *   deja fija (no editable); en modo edición queda preseleccionada.
 * El select de empresas se carga desde GET /admin/empresas.
 */
export default function AdminUsuarioFormModal({ open, onClose, onSaved, usuario, empresaId }) {
  const isEditing = !!usuario;
  const empresaFija = empresaId !== undefined && empresaId !== null;

  const [empresas, setEmpresas] = useState([]);
  const [form, setForm] = useState(() => ({
    nombre: usuario?.nombre ?? "",
    email: usuario?.email ?? "",
    password: "",
    rol: usuario?.rol ?? "usuario",
    empresa_id: empresaFija
      ? String(empresaId)
      : usuario?.empresa_id
        ? String(usuario.empresa_id)
        : "",
  }));
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    let active = true;
    getEmpresasAdmin()
      .then((data) => {
        if (active) setEmpresas(data);
      })
      .catch(() => {
        // El select queda vacío; el backend igual valida el empresa_id si llega.
      });
    return () => {
      active = false;
    };
  }, []);

  if (!open) return null;

  const empresaNombre = empresas.find((e) => e.id === Number(empresaId))?.nombre;

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.nombre.trim()) {
      nextErrors.nombre = "El nombre es obligatorio.";
    }
    if (!form.email.includes("@") || !form.email.includes(".")) {
      nextErrors.email = "El email debe tener un formato válido.";
    }
    if (!isEditing && form.password.length < 6) {
      nextErrors.password = "La contraseña debe tener al menos 6 caracteres.";
    }
    if (isEditing && form.password && form.password.length < 6) {
      nextErrors.password = "La contraseña debe tener al menos 6 caracteres.";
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
      const empresa_id = form.empresa_id ? Number(form.empresa_id) : null;

      if (isEditing) {
        const payload = {
          nombre: form.nombre,
          email: form.email,
          rol: form.rol,
          empresa_id,
        };
        if (form.password) payload.password = form.password;
        await actualizarUsuarioAdmin(usuario.id, payload);
      } else {
        await crearUsuarioAdmin({
          nombre: form.nombre,
          email: form.email,
          password: form.password,
          rol: form.rol,
          empresa_id,
        });
      }
      onSaved?.();
      onClose();
    } catch (err) {
      setApiError(
        err?.response?.data?.message || "No se pudo guardar el usuario. Intentá nuevamente."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={isEditing ? "Editar usuario" : "Nuevo usuario"}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-ink">Nombre</label>
          <Input
            type="text"
            value={form.nombre}
            onChange={handleChange("nombre")}
            invalid={!!errors.nombre}
            placeholder="Nombre y apellido"
          />
          {errors.nombre && <p className="mt-1 text-xs text-danger">{errors.nombre}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-ink">Email</label>
          <Input
            type="email"
            value={form.email}
            onChange={handleChange("email")}
            invalid={!!errors.email}
            placeholder="usuario@empresa.com"
          />
          {errors.email && <p className="mt-1 text-xs text-danger">{errors.email}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-ink">Contraseña</label>
          <Input
            type="password"
            value={form.password}
            onChange={handleChange("password")}
            invalid={!!errors.password}
            placeholder={isEditing ? "Dejá vacío para no cambiar" : "Mínimo 6 caracteres"}
          />
          {errors.password && (
            <p className="mt-1 text-xs text-danger">{errors.password}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-ink">Rol</label>
          <Select value={form.rol} onChange={handleChange("rol")}>
            {ROLES.map((r) => (
              <option key={r} value={r} className="capitalize">
                {r}
              </option>
            ))}
          </Select>
        </div>

        {empresaFija && !isEditing ? (
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Empresa</label>
            <p className="rounded-md border border-line bg-surface-alt px-3 py-2 text-sm text-muted">
              Asignada: {empresaNombre || `Empresa #${empresaId}`}
            </p>
          </div>
        ) : (
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Empresa</label>
            <Select value={form.empresa_id} onChange={handleChange("empresa_id")}>
              <option value="">Sin empresa</option>
              {empresas.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nombre}
                </option>
              ))}
            </Select>
          </div>
        )}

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