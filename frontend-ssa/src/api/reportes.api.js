import axiosClient from "./axiosClient";

/**
 * Capa de acceso a datos de Reportes.
 * GET /reportes/agregaciones está scoped por empresa (JWT);
 * GET /admin/reportes/agregaciones es global y exige superadmin.
 * Filtros: entidad_tipo, estado, desde, hasta.
 */

export const getAgregaciones = (params = {}) =>
  axiosClient.get("/reportes/agregaciones", { params }).then((res) => res.data);

export const getAgregacionesAdmin = (params = {}) =>
  axiosClient.get("/admin/reportes/agregaciones", { params }).then((res) => res.data);