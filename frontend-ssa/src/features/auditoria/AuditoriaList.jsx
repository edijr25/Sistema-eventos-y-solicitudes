import { useEffect, useState, useCallback } from "react";
import { getAuditoria } from "../../api/auditoria.api";
import AuditoriaTable from "./AuditoriaTable";
import Card from "../../components/ui/Card";
import { Input, Select } from "../../components/ui/Input";
import Button from "../../components/ui/Button";

const ENTIDADES = ["sucesos", "solicitudes", "proyectos", "sla-config", "solicitud"];

/**
 * Bitácora de operaciones de mi empresa (AUD-2): solo admin empresa.
 * Filtros: entidad_tipo, desde, hasta.
 */
export default function AuditoriaList() {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [filtros, setFiltros] = useState({ entidad_tipo: "", desde: "", hasta: "" });

  const load = useCallback(async (f = filtros) => {
    setIsLoading(true);
    setError("");
    try {
      const params = {};
      if (f.entidad_tipo) params.entidad_tipo = f.entidad_tipo;
      if (f.desde) params.desde = f.desde;
      if (f.hasta) params.hasta = f.hasta;
      const data = await getAuditoria(params);
      setItems(data);
    } catch (err) {
      setError("No se pudo cargar la bitácora. Reintentá más tarde.");
    } finally {
      setIsLoading(false);
    }
  }, [filtros]);

  useEffect(() => {
    load();
  }, [load]);

  const handleFilterChange = (field) => (e) => {
    setFiltros((prev) => ({ ...prev, [field]: e.target.value }));
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-l-4 border-violet pl-4">
        <div>
          <h1 className="font-display text-2xl font-semibold uppercase tracking-wide text-ink">
            Auditoría
          </h1>
          <p className="text-sm text-muted">
            Bitácora de operaciones de tu empresa: quién, qué y cuándo
          </p>
        </div>
      </div>

      <Card className="mb-4 p-4">
        <div className="grid gap-3 md:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted">
              Entidad
            </label>
            <Select value={filtros.entidad_tipo} onChange={handleFilterChange("entidad_tipo")}>
              <option value="">Todas</option>
              {ENTIDADES.map((e) => (
                <option key={e} value={e}>{e}</option>
              ))}
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted">
              Desde
            </label>
            <Input type="date" value={filtros.desde} onChange={handleFilterChange("desde")} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted">
              Hasta
            </label>
            <Input type="date" value={filtros.hasta} onChange={handleFilterChange("hasta")} />
          </div>
          <div className="flex items-end">
            <Button variant="violet" onClick={() => load(filtros)}>
              Aplicar filtros
            </Button>
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        {isLoading ? (
          <p className="p-6 text-sm text-muted">Cargando bitácora…</p>
        ) : error ? (
          <p className="p-6 text-sm text-danger">{error}</p>
        ) : (
          <AuditoriaTable items={items} />
        )}
      </Card>
    </div>
  );
}