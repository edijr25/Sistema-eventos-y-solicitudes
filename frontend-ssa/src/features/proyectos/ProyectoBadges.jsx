import Badge from "../../components/ui/Badge";

const ESTADO_VARIANT = {
  pendiente: "info",
  en_progreso: "warning",
  completado: "success",
  cancelado: "danger",
};

export function EstadoProyectoBadge({ estado }) {
  const key = estado || "pendiente";
  return <Badge variant={ESTADO_VARIANT[key] || "info"}>{key}</Badge>;
}