import { useEffect, useState, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  getFlujos,
  guardarFlujos,
  eliminarPasoFlujo,
  limpiarFlujo,
  getFlujosAdmin,
  guardarFlujosAdmin,
  eliminarPasoFlujoAdmin,
} from "../../api/flujos.api";
import { getEmpresasAdmin } from "../../api/admin.api";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import { Input, Select } from "../../components/ui/Input";
import Badge from "../../components/ui/Badge";

const ROLES = ["admin", "usuario", "superadmin"];
const TERMINALES = ["aprobada", "rechazada"];

const pasoVacio = (orden) => ({
  id: undefined,
  orden,
  rol_requerido: "admin",
  estado_destino: "",
  aprobador_id: "",
});

/**
 * Editor de flujos de aprobación (APF-1).
 * - Superadmin (consola /admin): selector de empresa, vía /admin/flujos.
 * - Admin empresa (vía FlujoConfigModal): empresaIdFija, vía /flujos-aprobacion.
 */
export default function AdminFlujos({ empresaIdFija, onSaved }) {
  const { user } = useAuth();
  const esSuperadmin = user?.rol === "superadmin" && !empresaIdFija;

  const [empresas, setEmpresas] = useState([]);
  const [empresaId, setEmpresaId] = useState(empresaIdFija || "");
  const [pasos, setPasos] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");

  const loadPasos = useCallback(async (eid) => {
    if (eid === "" || eid === undefined || eid === null) {
      setPasos([]);
      return;
    }
    setIsLoading(true);
    setError("");
    try {
      const data = esSuperadmin ? await getFlujosAdmin(eid) : await getFlujos();
      setPasos(data);
    } catch (err) {
      setError("No se pudieron cargar los pasos del flujo.");
    } finally {
      setIsLoading(false);
    }
  }, [esSuperadmin]);

  useEffect(() => {
    if (esSuperadmin) {
      getEmpresasAdmin().then((data) => {
        setEmpresas(data);
        if (data.length > 0) {
          const primera = data[0].id;
          setEmpresaId(primera);
          loadPasos(primera);
        }
      }).catch(() => setError("No se pudieron cargar las empresas."));
    } else if (empresaIdFija) {
      loadPasos(empresaIdFija);
    }
  }, [esSuperadmin, empresaIdFija, loadPasos]);

  const handleEmpresaChange = (e) => {
    const eid = e.target.value;
    setEmpresaId(eid);
    setSaved("");
    loadPasos(eid);
  };

  const updatePaso = (idx, field, value) => {
    setPasos((prev) => prev.map((p, i) => (i === idx ? { ...p, [field]: value } : p)));
    setSaved("");
  };

  const agregarPaso = () => {
    const maxOrden = pasos.reduce((m, p) => Math.max(m, Number(p.orden) || 0), 0);
    setPasos((prev) => [...prev, pasoVacio(maxOrden + 1)]);
  };

  const quitarPasoLocal = (idx) => {
    setPasos((prev) => prev.filter((_, i) => i !== idx).map((p, i) => ({ ...p, orden: i + 1 })));
  };

  const validarLocal = () => {
    const ordenes = new Set();
    for (const p of pasos) {
      if (p.orden === undefined || p.orden === null || p.orden === "") return "Cada paso debe tener un orden.";
      if (ordenes.has(Number(p.orden))) return `Orden duplicado: ${p.orden}.`;
      ordenes.add(Number(p.orden));
      if (!p.rol_requerido) return `Rol requerido vacío en el paso ${p.orden}.`;
      if (!p.estado_destino || !p.estado_destino.trim()) return `Estado destino vacío en el paso ${p.orden}.`;
    }
    if (pasos.length > 0) {
      const ultimo = [...pasos].sort((a, b) => Number(a.orden) - Number(b.orden))[pasos.length - 1];
      if (!TERMINALES.includes(ultimo.estado_destino)) {
        return "El último paso debe ser terminal (aprobada o rechazada).";
      }
    }
    return null;
  };

  const handleSave = async () => {
    setError("");
    setSaved("");
    const localError = validarLocal();
    if (localError) {
      setError(localError);
      return;
    }
    if (!esSuperadmin && empresaId === "") {
      setError("Seleccioná la empresa.");
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        entidad: "solicitud",
        nombre: "Flujo de aprobación de solicitudes",
        pasos: pasos.map((p) => ({
          orden: Number(p.orden),
          rol_requerido: p.rol_requerido,
          estado_destino: p.estado_destino.trim(),
          aprobador_id: p.aprobador_id ? Number(p.aprobador_id) : null,
        })),
      };
      if (esSuperadmin) {
        await guardarFlujosAdmin({ ...payload, empresa_id: Number(empresaId) });
      } else {
        await guardarFlujos(payload);
      }
      setSaved("Flujo guardado correctamente.");
      onSaved?.();
      await loadPasos(empresaId);
    } catch (err) {
      setError(err?.response?.data?.message || "No se pudo guardar el flujo.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeletePaso = async (id) => {
    setError("");
    setSaved("");
    try {
      if (esSuperadmin) {
        await eliminarPasoFlujoAdmin(id);
      } else {
        await eliminarPasoFlujo(id);
      }
      setSaved("Paso eliminado.");
      await loadPasos(empresaId);
    } catch (err) {
      setError(err?.response?.data?.message || "No se pudo eliminar el paso.");
    }
  };

  const handleLimpiar = async () => {
    setError("");
    setSaved("");
    try {
      await limpiarFlujo("solicitud");
      setSaved("Flujo eliminado por completo. Las solicitudes vuelven al comportamiento simple.");
      setPasos([]);
    } catch (err) {
      setError(err?.response?.data?.message || "No se pudo limpiar el flujo.");
    }
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold uppercase tracking-wide text-ink">
            Flujos de aprobación
          </h2>
          <p className="text-sm text-muted">
            Pasos de aprobación de solicitudes por empresa (último paso siempre terminal)
          </p>
        </div>
        {esSuperadmin && (
          <div className="w-64">
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted">Empresa</label>
            <Select value={empresaId} onChange={handleEmpresaChange}>
              {empresas.map((e) => (
                <option key={e.id} value={e.id}>{e.nombre}</option>
              ))}
            </Select>
          </div>
        )}
      </div>

      <Card className="overflow-hidden">
        <header className="flex items-center justify-between border-b border-line bg-surface-alt px-4 py-3">
          <h3 className="font-display text-base font-semibold uppercase tracking-wide text-ink">
            Pasos del flujo ({pasos.length})
          </h3>
          <div className="flex gap-2">
            {pasos.length > 0 && (
              <Button size="sm" variant="danger" onClick={handleLimpiar}>Limpiar flujo</Button>
            )}
            <Button size="sm" variant="info" onClick={agregarPaso}>+ Agregar paso</Button>
          </div>
        </header>

        {isLoading ? (
          <p className="p-6 text-sm text-muted">Cargando pasos…</p>
        ) : pasos.length === 0 ? (
          <p className="p-6 text-sm text-muted">
            Sin pasos configurados: las solicitudes usan el comportamiento simple (aprobar/rechazar).
          </p>
        ) : (
          <div className="divide-y divide-line">
            {pasos.map((p, idx) => (
              <div key={p.id ?? `nuevo-${idx}`} className="flex flex-wrap items-end gap-3 px-4 py-3">
                <div className="w-16">
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted">Orden</label>
                  <Input type="number" min="1" value={p.orden} onChange={(e) => updatePaso(idx, "orden", e.target.value)} />
                </div>
                <div className="w-32">
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted">Rol requerido</label>
                  <Select value={p.rol_requerido} onChange={(e) => updatePaso(idx, "rol_requerido", e.target.value)}>
                    {ROLES.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </Select>
                </div>
                <div className="w-44">
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted">Estado destino</label>
                  <Input value={p.estado_destino} onChange={(e) => updatePaso(idx, "estado_destino", e.target.value)} placeholder="en_revision / aprobada" />
                </div>
                <div className="w-28">
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted">Aprobador (id)</label>
                  <Input value={p.aprobador_id ?? ""} onChange={(e) => updatePaso(idx, "aprobador_id", e.target.value)} placeholder="opcional" />
                </div>
                <div className="flex gap-2 pb-0.5">
                  {p.id !== undefined && (
                    <Button size="sm" variant="danger" onClick={() => handleDeletePaso(p.id)}>Eliminar</Button>
                  )}
                  <Button size="sm" variant="ghost" onClick={() => quitarPasoLocal(idx)}>Quitar</Button>
                </div>
                {p.id !== undefined && (
                  <Badge variant="neutral">guardado</Badge>
                )}
              </div>
            ))}
          </div>
        )}

        <footer className="border-t border-line bg-surface-alt px-4 py-3">
          {error && <p className="mb-2 text-sm text-danger">{error}</p>}
          {saved && <p className="mb-2 text-sm text-success">{saved}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="info" onClick={handleSave} disabled={isSaving || isLoading}>
              {isSaving ? "Guardando…" : "Guardar flujo"}
            </Button>
          </div>
        </footer>
      </Card>
    </div>
  );
}