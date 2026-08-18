import { useEffect, useState, useCallback } from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, Legend } from "recharts";
import { getAgregaciones } from "../../api/reportes.api";
import { useChartTheme } from "../../lib/chartTheme";
import { exportCsv } from "../../lib/exportCsv";
import { SlaBadge } from "../sla/SlaBadges";
import Card from "../../components/ui/Card";
import KpiCard from "../../components/ui/KpiCard";
import Button from "../../components/ui/Button";
import { Input, Select } from "../../components/ui/Input";
import Badge from "../../components/ui/Badge";

const ENTIDADES = ["sucesos", "solicitudes", "proyectos"];

const ESTADO_COLORS = {
  abierto: "#3b82f6",
  en_proceso: "#f59e0b",
  resuelto: "#10b981",
  cerrado: "#64748b",
  pendiente: "#3b82f6",
  aprobada: "#10b981",
  rechazada: "#ef4444",
  en_progreso: "#f59e0b",
  completado: "#10b981",
  cancelado: "#ef4444",
};

const SLA_COLORS = {
  en_plazo: "#10b981",
  por_vencer: "#e8960c",
  vencido: "#da4f4f",
};

const ETIQUETA_ESTADO = {
  abierto: "Abierto",
  en_proceso: "En proceso",
  resuelto: "Resuelto",
  cerrado: "Cerrado",
  pendiente: "Pendiente",
  aprobada: "Aprobada",
  rechazada: "Rechazada",
  en_progreso: "En progreso",
  completado: "Completado",
  cancelado: "Cancelado",
};

/**
 * Reportes (módulo verde): agregaciones por estado + SLA con filtros
 * por entidad/estado/período y export CSV client-side (REP-1/REP-2).
 */
export default function ReportesView() {
  const t = useChartTheme();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [filtros, setFiltros] = useState({ entidad_tipo: "sucesos", estado: "", desde: "", hasta: "" });

  const load = useCallback(async (f = filtros) => {
    setIsLoading(true);
    setError("");
    try {
      const params = { entidad_tipo: f.entidad_tipo };
      if (f.estado) params.estado = f.estado;
      if (f.desde) params.desde = f.desde;
      if (f.hasta) params.hasta = f.hasta;
      const res = await getAgregaciones(params);
      setData(res);
    } catch (err) {
      setError("No se pudieron cargar los reportes. Reintentá más tarde.");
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

  const handleExport = () => {
    if (!data) return;
    const filas = [
      ...Object.entries(data.por_estado).map(([k, v]) => [data.entidad_tipo, "estado", ETIQUETA_ESTADO[k] || k, v]),
      ...Object.entries(data.por_sla_estado).map(([k, v]) => [data.entidad_tipo, "sla", k, v]),
    ];
    exportCsv({
      filename: `reporte-${data.entidad_tipo}.csv`,
      headers: ["Entidad", "Dimensión", "Valor", "Cantidad"],
      rows: filas,
    });
  };

  const estadosChart = Object.entries(data?.por_estado || {}).map(([k, v]) => ({
    key: k,
    name: ETIQUETA_ESTADO[k] || k,
    value: v || 0,
  }));
  const slaChart = Object.entries(data?.por_sla_estado || {}).map(([k, v]) => ({
    key: k,
    name: k,
    value: v || 0,
  })).filter((d) => d.value > 0);
  const conDatos = estadosChart.filter((d) => d.value > 0);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between border-l-4 border-success pl-4">
        <div>
          <h1 className="font-display text-2xl font-semibold uppercase tracking-wide text-ink">
            Reportes
          </h1>
          <p className="text-sm text-muted">
            Agregaciones de tu empresa por entidad, estado y período
          </p>
        </div>
        <Button variant="success" onClick={handleExport} disabled={!data}>
          Exportar CSV
        </Button>
      </div>

      <Card className="mb-4 p-4">
        <div className="grid gap-3 md:grid-cols-5">
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted">Entidad</label>
            <Select value={filtros.entidad_tipo} onChange={handleFilterChange("entidad_tipo")}>
              {ENTIDADES.map((e) => (
                <option key={e} value={e}>{e}</option>
              ))}
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted">Estado</label>
            <Select value={filtros.estado} onChange={handleFilterChange("estado")}>
              <option value="">Todos</option>
              {Object.keys(ESTADO_COLORS).map((e) => (
                <option key={e} value={e}>{ETIQUETA_ESTADO[e] || e}</option>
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
            <Button variant="success" onClick={() => load(filtros)}>Aplicar</Button>
          </div>
        </div>
      </Card>

      {isLoading ? (
        <p className="text-sm text-muted">Cargando reportes…</p>
      ) : error ? (
        <p className="text-sm text-danger">{error}</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <KpiCard icon="total" label="Total" value={data.total} accent="text-success" />
            <KpiCard icon="check" label="En plazo" value={data.por_sla_estado.en_plazo} />
            <KpiCard icon="clock" label="Por vencer" value={data.por_sla_estado.por_vencer} accent="text-accent" />
            <KpiCard icon="alert" label="Vencidos" value={data.por_sla_estado.vencido} accent="text-danger" />
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <Card className="p-4">
              <h3 className="text-sm font-medium text-ink">Conteos por estado</h3>
              <div className="mt-4 h-64">
                {conDatos.length === 0 ? (
                  <p className="text-sm text-muted">Sin datos en el período.</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={estadosChart} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={t.grid} vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 12, fill: t.tick }} axisLine={false} tickLine={false} />
                      <YAxis allowDecimals={false} domain={[0, (m) => (m === 0 ? 1 : m + 1)]} tick={{ fontSize: 12, fill: t.tick }} axisLine={false} tickLine={false} />
                      <Tooltip cursor={{ fill: t.cursor }} contentStyle={{ borderRadius: 8, border: `1px solid ${t.tooltipBorder}`, fontSize: 12, backgroundColor: t.tooltipBg, color: t.tick }} />
                      <Bar dataKey="value" name="Cantidad" radius={[6, 6, 0, 0]}>
                        {estadosChart.map((entry) => (
                          <Cell key={entry.key} fill={ESTADO_COLORS[entry.key] || "#10b981"} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </Card>

            <Card className="p-4">
              <h3 className="text-sm font-medium text-ink">Estado SLA</h3>
              <div className="mt-4 h-64">
                {slaChart.length === 0 ? (
                  <p className="text-sm text-muted">Sin SLA configurado o sin datos en el período.</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={slaChart} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3} stroke={t.pieStroke} strokeWidth={2}>
                        {slaChart.map((entry) => (
                          <Cell key={entry.key} fill={SLA_COLORS[entry.key] || "#10b981"} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: 8, border: `1px solid ${t.tooltipBorder}`, fontSize: 12, backgroundColor: t.tooltipBg, color: t.tick }} />
                      <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: t.legend }} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </Card>
          </div>

          <Card className="mt-6 overflow-hidden">
            <header className="border-b border-line bg-surface-alt px-4 py-3">
              <h3 className="font-display text-base font-semibold uppercase tracking-wide text-ink">
                Detalle de conteos
              </h3>
            </header>
            <div className="grid gap-6 p-4 md:grid-cols-2">
              <div className="space-y-2">
                {estadosChart.map((e) => (
                  <div key={e.key} className="flex items-center justify-between rounded-md border border-line bg-surface px-3 py-2">
                    <Badge variant={e.key === "rechazada" || e.key === "cancelado" ? "danger" : e.key === "aprobada" || e.key === "resuelto" || e.key === "completado" ? "success" : "neutral"}>
                      {e.name}
                    </Badge>
                    <span className="font-display text-xl font-bold text-ink">{e.value}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                {Object.entries(data.por_sla_estado).map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between rounded-md border border-line bg-surface px-3 py-2">
                    <SlaBadge estado={k} />
                    <span className="font-display text-xl font-bold text-ink">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}