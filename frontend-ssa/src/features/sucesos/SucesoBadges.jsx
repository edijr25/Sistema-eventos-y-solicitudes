import Badge from "../../components/ui/Badge";

const GRAVEDAD_VARIANT = {
  leve: "success",
  moderado: "warning",
  grave: "danger",
};

const TIPO_VARIANT = {
  Observación: "neutral",
  Incidente: "warning",
  Accidente: "danger",
};

const ESTADO_VARIANT = {
  abierto: "warning",
  en_proceso: "warning",
  resuelto: "success",
  cerrado: "neutral",
};

export function GravedadBadge({ nivel }) {
  return <Badge variant={GRAVEDAD_VARIANT[nivel] || "success"}>{nivel}</Badge>;
}

export function TipoBadge({ tipo }) {
  return <Badge variant={TIPO_VARIANT[tipo] || "neutral"}>{tipo}</Badge>;
}

export function EstadoSucesoBadge({ estado }) {
  const key = estado || "abierto";
  return <Badge variant={ESTADO_VARIANT[key] || "info"}>{key}</Badge>;
}