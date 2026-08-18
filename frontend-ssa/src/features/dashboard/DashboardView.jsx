import { useEffect, useState, useCallback } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { getDashboard } from "../../api/dashboard.api";
import { useAuth } from "../../context/AuthContext";
import { useChartTheme } from "../../lib/chartTheme";
import Card from "../../components/ui/Card";
import KpiCard from "../../components/ui/KpiCard";
import Icon from "../../components/ui/Icon";

const ESTADO_COLORS = {
  abierto: "#3b82f6",
  en_proceso: "#f59e0b",
  resuelto: "#10b981",
  cerrado: "#64748b",
};

const GRAVEDAD_COLORS = {
  leve: "#10b981",
  moderado: "#f59e0b",
  grave: "#ef4444",
};

const TIPO_COLORS = {
  "Observación": "#f59e0b",
  "Incidente": "#f97316",
  "Accidente": "#ef4444",
};

const ETIQUETAS_ESTADO = {
  abierto: "Abierto",
  en_proceso: "En proceso",
  resuelto: "Resuelto",
  cerrado: "Cerrado",
};

const ETIQUETAS_GRAVEDAD = {
  leve: "Leve",
  moderado: "Moderado",
  grave: "Grave",
};

const toChartData = (obj, etiquetas) =>
  Object.entries(obj || {}).map(([key, value]) => ({
    key,
    name: etiquetas[key] || key,
    value: value || 0,
  }));

function ChartCard({ title, subtitle, children }) {
  return (
    <Card className="p-4">
      <h3 className="text-sm font-medium text-ink">{title}</h3>
      {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
      <div className="mt-4 h-72">{children}</div>
    </Card>
  );
}

function BarraPorTipo({ data }) {
  const t = useChartTheme();
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={t.grid} vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 12, fill: t.tick }} axisLine={false} tickLine={false} />
        <YAxis
          allowDecimals={false}
          domain={[0, (dataMax) => (dataMax === 0 ? 1 : dataMax + 1)]}
          tick={{ fontSize: 12, fill: t.tick }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          cursor={{ fill: t.cursor }}
          contentStyle={{
            borderRadius: 8,
            border: `1px solid ${t.tooltipBorder}`,
            fontSize: 12,
            backgroundColor: t.tooltipBg,
            color: t.tick,
          }}
        />
        <Bar dataKey="value" name="Sucesos" radius={[6, 6, 0, 0]}>
          {data.map((entry, idx) => (
            <Cell key={`cell-${idx}`} fill={TIPO_COLORS[entry.key] || "#f59e0b"} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

function DonaPorEstado({ data }) {
  const t = useChartTheme();
  const conDatos = data.filter((d) => d.value > 0);

  if (conDatos.length === 0) {
    return <p className="text-sm text-muted">Sin datos para mostrar.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={conDatos}
          dataKey="value"
          nameKey="name"
          innerRadius={60}
          outerRadius={90}
          paddingAngle={3}
          stroke={t.pieStroke}
          strokeWidth={2}
        >
          {conDatos.map((entry, idx) => (
            <Cell key={`cell-${idx}`} fill={ESTADO_COLORS[entry.key] || "#64748b"} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            borderRadius: 8,
            border: `1px solid ${t.tooltipBorder}`,
            fontSize: 12,
            backgroundColor: t.tooltipBg,
            color: t.tick,
          }}
        />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: t.legend }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

function BarraPorGravedad({ data }) {
  const t = useChartTheme();
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={t.grid} vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 12, fill: t.tick }} axisLine={false} tickLine={false} />
        <YAxis
          allowDecimals={false}
          domain={[0, (dataMax) => (dataMax === 0 ? 1 : dataMax + 1)]}
          tick={{ fontSize: 12, fill: t.tick }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          cursor={{ fill: t.cursor }}
          contentStyle={{
            borderRadius: 8,
            border: `1px solid ${t.tooltipBorder}`,
            fontSize: 12,
            backgroundColor: t.tooltipBg,
            color: t.tick,
          }}
        />
        <Bar dataKey="value" name="Sucesos" radius={[6, 6, 0, 0]}>
          {data.map((entry, idx) => (
            <Cell key={`cell-${idx}`} fill={GRAVEDAD_COLORS[entry.key] || "#f59e0b"} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export default function DashboardView() {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const { user } = useAuth();

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const res = await getDashboard();
      setData(res);
    } catch (err) {
      setError("No se pudo cargar el dashboard. Reintentá más tarde.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (isLoading) {
    return <p className="text-sm text-muted">Cargando dashboard…</p>;
  }

  if (error) {
    return <p className="text-sm text-danger">{error}</p>;
  }

  const formatFecha = (fecha) => new Date(fecha).toLocaleDateString("es-AR");

  const porTipo = toChartData(data.por_tipo, {});
  const porGravedad = toChartData(data.por_gravedad, ETIQUETAS_GRAVEDAD);
  const porEstado = toChartData(data.por_estado, ETIQUETAS_ESTADO);

  return (
    <div>
      <div className="mb-6 border-l-4 border-accent pl-4">
        <h1 className="font-display text-2xl font-semibold uppercase tracking-wide text-ink">
          Dashboard
        </h1>
        <p className="text-sm text-muted">
          {user?.nombre ? `Hola, ${user.nombre}. ` : ""}
          KPIs y actividad reciente de tu empresa
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <KpiCard icon="total" label="Total de sucesos" value={data.total_sucesos} />
        <KpiCard icon="clock" label="Pendientes" value={data.solicitudes_pendientes} />
        <KpiCard icon="check" label="Aprobadas" value={data.solicitudes_aprobadas} />
        <KpiCard icon="alert" label="Graves" value={data.por_gravedad?.grave ?? 0} />
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <ChartCard title="Sucesos por tipo">
          <BarraPorTipo data={porTipo} />
        </ChartCard>

        <ChartCard title="Sucesos por gravedad">
          <BarraPorGravedad data={porGravedad} />
        </ChartCard>

        <ChartCard title="Sucesos por estado">
          <DonaPorEstado data={porEstado} />
        </ChartCard>

        <Card className="p-4">
          <h3 className="text-sm font-medium text-ink">Actividad reciente</h3>
          {data.actividad_reciente.length === 0 ? (
            <p className="mt-4 text-sm text-muted">No hay actividad reciente.</p>
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {data.actividad_reciente.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3 rounded-md py-2 transition hover:bg-surface-alt">
                  <Icon
                    name={item.tipo === "suceso" ? "alert" : "solicitudes"}
                    className="mt-0.5 h-4 w-4 shrink-0 text-muted"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">{item.titulo}</p>
                    <p className="truncate text-xs text-muted">{item.detalle}</p>
                  </div>
                  <span className="ml-auto shrink-0 font-mono text-xs text-muted">
                    {formatFecha(item.fecha)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}