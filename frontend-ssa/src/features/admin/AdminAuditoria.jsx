import { useEffect, useState, useCallback } from "react";
import { getAuditoriaAdmin } from "../../api/auditoria.api";
import { getEmpresasAdmin } from "../../api/admin.api";
import AuditoriaTable from "../auditoria/AuditoriaTable";
import Card from "../../components/ui/Card";
import { Input, Select } from "../../components/ui/Input";
import Button from "../../components/ui/Button";

/**
 * Tab "Auditoría" de la consola superadmin: log global (AUD-2).
 * Filtros: entidad_tipo, empresa, desde, hasta.
 */
export default function AdminAuditoria() {
  const [items, setItems] = useState([]);
  const [empresas, setEmpresas] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [filtros, setFiltros] = useState({ entidad_tipo: "", empresa_id: "", desde: "", hasta: "" });

  const load = useCallback(async (f = filtros) => {
    setIsLoading(true);
    setError("");
    try {
      const params = {};
      if (f.entidad_tipo) params.entidad_tipo = f.entidad_tipo;
      if (f.empresa_id) params.empresa_id = f.empresa_id;
      if (f.desde) params.desde = f.desde;
      if (f.hasta) params.hasta = f.hasta;
      const data = await getAuditoriaAdmin(params);
      setItems(data);
    } catch (err) {
      setError("No se pudo cargar la bitácora global. Reintentá más tarde.");
    } finally {
      setIsLoading(false);
    }
  }, [filtros]);

  useEffect(() => {
    load();
    getEmpresasAdmin()
      .then(setEmpresas)
      .catch(() => {});
  }, [load]);

  const handleFilterChange = (field) => (e) => {
    setFiltros((prev) => ({ ...prev, [field]: e.target.value }));
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold uppercase tracking-wide text-ink">
            Auditoría global
          </h2>
          <p className="text-sm text-muted">Bitácora de operaciones de todas las empresas</p>
        </div>
      </div>

      <Card className="mb-4 p-4">
        <div className="grid gap-3 md:grid-cols-5">
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted">Entidad</label>
            <Select value={filtros.entidad_tipo} onChange={handleFilterChange("entidad_tipo")}>
              <option value="">Todas</option>
              {["sucesos", "solicitudes", "proyectos", "sla-config", "solicitud"].map((e) => (
                <option key={e} value={e}>{e}</option>
              ))}
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted">Empresa</label>
            <Select value={filtros.empresa_id} onChange={handleFilterChange("empresa_id")}>
              <option value="">Todas</option>
              {empresas.map((e) => (
                <option key={e.id} value={e.id}>{e.nombre}</option>
              ))}
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted">Desde</label>
            <Input type="date" value={filtros.desde} onChange={handleFilterChange("desde")} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted">Hasta</label>
            <Input type="date" value={filtros.hasta} onChange={handleFilterChange("hasta")} />
          </div>
          <div className="flex items-end">
            <Button variant="violet" onClick={() => load(filtros)}>Aplicar filtros</Button>
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        {isLoading ? (
          <p className="p-6 text-sm text-muted">Cargando bitácora…</p>
        ) : error ? (
          <p className="p-6 text-sm text-danger">{error}</p>
        ) : (
          <AuditoriaTable items={items} showEmpresa />
        )}
      </Card>
    </div>
  );
}