import axiosClient from "./axiosClient";

/**
 * Capa de acceso a datos de Auditoría.
 * El backend resuelve el alcance desde el JWT: GET /auditoria devuelve
 * solo la empresa del usuario (requiere rol admin); /admin/auditoria es
 * global y exige superadmin. El frontend nunca envía empresa_id.
 */

// GET /auditoria?entidad_tipo=&desde=&hasta= (admin empresa)
export const getAuditoria = (filtros = {}) =>
  axiosClient.get("/auditoria", { params: filtros }).then((res) => res.data);

// GET /admin/auditoria?entidad_tipo=&empresa_id=&desde=&hasta= (superadmin)
export const getAuditoriaAdmin = (filtros = {}) =>
  axiosClient.get("/admin/auditoria", { params: filtros }).then((res) => res.data);