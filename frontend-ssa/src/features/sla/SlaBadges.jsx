import Badge from "../../components/ui/Badge";

/**
 * Badges de estado SLA (módulo ámbar): semáforo sobre tokens existentes.
 * en_plazo -> success · por_vencer -> warning (accent ámbar) · vencido -> danger
 */
const SLA_VARIANT = {
  en_plazo: "success",
  por_vencer: "warning",
  vencido: "danger",
};

const SLA_LABEL = {
  en_plazo: "En plazo",
  por_vencer: "Por vencer",
  vencido: "Vencido",
};

export function SlaBadge({ estado }) {
  const key = estado || "sin_sla";
  if (key === "sin_sla") return <Badge variant="neutral">Sin SLA</Badge>;
  return <Badge variant={SLA_VARIANT[key] || "neutral"}>{SLA_LABEL[key] || key}</Badge>;
}

const ENTIDAD_LABEL = {
  sucesos: "Sucesos",
  solicitudes: "Solicitudes",
  proyectos: "Proyectos",
};

export function EntidadTipoLabel({ tipo }) {
  return ENTIDAD_LABEL[tipo] || tipo;
}