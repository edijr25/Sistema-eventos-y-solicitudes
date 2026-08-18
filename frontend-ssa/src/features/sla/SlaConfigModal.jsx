import { useEffect, useState } from "react";
import { getSlaConfig, guardarSlaConfig, eliminarSlaConfig } from "../../api/sla.api";
import Modal from "../../components/ui/Modal";
import Button from "../../components/ui/Button";
import { Input, Select } from "../../components/ui/Input";

const ENTIDADES = ["sucesos", "solicitudes", "proyectos"];

/**
 * Modal de configuración SLA por empresa (SLA-1): solo admin empresa.
 * PUT upsert por entidad_tipo; DELETE para quitar la config.
 */
export default function SlaConfigModal({ open, onClose, onSaved }) {
  const [form, setForm] = useState({ entidad_tipo: "sucesos", horas_respuesta: "24", horas_resolucion: "72" });
  const [configs, setConfigs] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setSaved("");
    setIsLoading(true);
    getSlaConfig()
      .then((data) => {
        setConfigs(data);
        const existente = data[0];
        if (existente) {
          setForm({
            entidad_tipo: existente.entidad_tipo,
            horas_respuesta: String(existente.horas_respuesta),
            horas_resolucion: String(existente.horas_resolucion),
          });
        }
      })
      .catch(() => setError("No se pudieron cargar las configuraciones actuales."))
      .finally(() => setIsLoading(false));
  }, [open]);

  if (!open) return null;

  const configActual = configs.find((c) => c.entidad_tipo === form.entidad_tipo);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setError("");
    setSaved("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaved("");
    setIsSaving(true);
    try {
      // empresa_id NO se envía: el backend lo toma del JWT.
      await guardarSlaConfig({
        entidad_tipo: form.entidad_tipo,
        horas_respuesta: Number(form.horas_respuesta),
        horas_resolucion: Number(form.horas_resolucion),
      });
      setSaved("Configuración guardada correctamente.");
      onSaved?.();
      const data = await getSlaConfig();
      setConfigs(data);
    } catch (err) {
      setError(err?.response?.data?.message || "No se pudo guardar la configuración.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    setError("");
    setSaved("");
    try {
      await eliminarSlaConfig(form.entidad_tipo);
      setSaved("Configuración eliminada.");
      setConfigs((prev) => prev.filter((c) => c.entidad_tipo !== form.entidad_tipo));
      onSaved?.();
    } catch (err) {
      setError(err?.response?.data?.message || "No se pudo eliminar la configuración.");
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Configurar SLA">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-ink">Entidad</label>
          <Select value={form.entidad_tipo} onChange={handleChange("entidad_tipo")}>
            {ENTIDADES.map((e) => (
              <option key={e} value={e}>{e}</option>
            ))}
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">
              Horas de respuesta
            </label>
            <Input
              type="number"
              min="1"
              value={form.horas_respuesta}
              onChange={handleChange("horas_respuesta")}
              placeholder="24"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">
              Horas de resolución
            </label>
            <Input
              type="number"
              min="1"
              value={form.horas_resolucion}
              onChange={handleChange("horas_resolucion")}
              placeholder="72"
            />
          </div>
        </div>

        {configActual && (
          <p className="text-xs text-muted">
            Configuración actual de {form.entidad_tipo}: {configActual.horas_respuesta}h de
            respuesta / {configActual.horas_resolucion}h de resolución.
          </p>
        )}

        {error && <p className="text-sm text-danger">{error}</p>}
        {saved && <p className="text-sm text-success">{saved}</p>}

        <div className="flex justify-end gap-2 pt-2">
          {configActual && (
            <Button type="button" variant="danger" onClick={handleDelete}>
              Eliminar
            </Button>
          )}
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={isSaving || isLoading}>
            {isSaving ? "Guardando…" : "Guardar"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}