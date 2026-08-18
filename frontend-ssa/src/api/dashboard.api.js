import axiosClient from "./axiosClient";

/**
 * Capa de acceso a datos para el dashboard.
 * El backend calcula los KPIs filtrando por empresa_id a partir del JWT.
 */

// GET /dashboard
export const getDashboard = () =>
  axiosClient.get("/dashboard").then((res) => res.data);
