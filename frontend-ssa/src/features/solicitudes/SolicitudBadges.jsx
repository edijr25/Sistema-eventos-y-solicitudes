import Badge from "../../components/ui/Badge";

const ESTADO_VARIANT = {
  pendiente: "info",
  aprobada: "success",
  rechazada: "danger",
};

const PRIORIDAD_VARIANT = {
  baja: "neutral",
  media: "warning",
  alta: "danger",
};

export function EstadoSolicitudBadge({ estado }) {
  return <Badge variant={ESTADO_VARIANT[estado] || "warning"}>{estado}</Badge>;
}

export function PrioridadBadge({ prioridad }) {
  return <Badge variant={PRIORIDAD_VARIANT[prioridad] || "neutral"}>{prioridad}</Badge>;
}