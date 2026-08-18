import Badge from "../../components/ui/Badge";

const ESTADO_EMPRESA_VARIANT = {
  activa: "success",
  inactiva: "danger",
};

const LICENCIA_VARIANT = {
  vigente: "success",
  por_vencer: "warning",
  vencida: "danger",
  inactiva: "neutral",
};

const PLAN_VARIANT = {
  basico: "neutral",
  pro: "violet",
};

const ROL_VARIANT = {
  superadmin: "danger",
  admin: "violet",
  usuario: "neutral",
};

export function EstadoEmpresaBadge({ estado }) {
  const key = estado || "activa";
  return <Badge variant={ESTADO_EMPRESA_VARIANT[key] || "success"}>{key}</Badge>;
}

export function LicenciaBadge({ estado_licencia }) {
  const key = estado_licencia || "vigente";
  return <Badge variant={LICENCIA_VARIANT[key] || "success"}>{key}</Badge>;
}

export function PlanBadge({ plan }) {
  const key = plan || "basico";
  return <Badge variant={PLAN_VARIANT[key] || "neutral"}>{key}</Badge>;
}

export function RolUsuarioBadge({ rol }) {
  const key = rol || "usuario";
  return <Badge variant={ROL_VARIANT[key] || "neutral"}>{key}</Badge>;
}