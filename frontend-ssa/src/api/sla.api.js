import axiosClient from "./axiosClient";

/**
 * Capa de acceso a datos de SLA.
 * La configuración por empresa la resuelve el backend desde el JWT:
 * el frontend NUNCA envía empresa_id.
 */

// GET /sla-config — configuraciones de mi empresa
export const getSlaConfig = () =>
  axiosClient.get("/sla-config").then((res) => res.data);

// PUT /sla-config — upsert { entidad_tipo, horas_respuesta, horas_resolucion } (admin empresa)
export const guardarSlaConfig = (payload) =>
  axiosClient.put("/sla-config", payload).then((res) => res.data);

// DELETE /sla-config/:entidadTipo (admin empresa)
export const eliminarSlaConfig = (entidadTipo) =>
  axiosClient.delete(`/sla-config/${entidadTipo}`).then((res) => res.data);

// GET /sla — agregación de vencimientos de mi empresa
export const getSla = () =>
  axiosClient.get("/sla").then((res) => res.data);