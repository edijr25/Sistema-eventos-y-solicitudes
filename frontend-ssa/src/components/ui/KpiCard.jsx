import Icon from "./Icon";

/**
 * Tarjeta de KPI con número display (Barlow Condensed) e icono SVG.
 * Unifica las KPIs duplicadas de DashboardView y AdminDashboard.
 */
export default function KpiCard({
  icon,
  label,
  value,
  accent = "text-ink",
}) {
  return (
    <div className="rounded-lg border border-line bg-surface p-4 shadow-sm">
      <div className="flex items-center gap-2 text-sm text-muted">
        <Icon name={icon} className="h-4 w-4 shrink-0" />
        <span className="truncate">{label}</span>
      </div>
      <p className={`mt-2 font-display text-4xl font-bold leading-none ${accent}`}>
        {value}
      </p>
    </div>
  );
}