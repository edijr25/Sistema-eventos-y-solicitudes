import axiosClient from "./axiosClient";

/**
 * Capa de acceso a datos de Flujos de aprobación.
 * Empresa: /flujos-aprobacion (escritura admin empresa, lectura autenticada).
 * Superadmin: /admin/flujos con empresa_id explícito (única excepción
 * a la regla "empresa_id nunca del body").
 */

// GET /flujos-aprobacion — pasos del flujo de mi empresa
export const getFlujos = () =>
  axiosClient.get("/flujos-aprobacion").then((res) => res.data);

// POST /flujos-aprobacion — { entidad, nombre, pasos } reemplaza los pasos (admin empresa)
export const guardarFlujos = (payload) =>
  axiosClient.post("/flujos-aprobacion", payload).then((res) => res.data);

// PUT /flujos-aprobacion/:id — actualiza un paso (admin empresa)
export const actualizarPasoFlujo = (id, payload) =>
  axiosClient.put(`/flujos-aprobacion/${id}`, payload).then((res) => res.data);

// DELETE /flujos-aprobacion/:id — elimina un paso (admin empresa)
export const eliminarPasoFlujo = (id) =>
  axiosClient.delete(`/flujos-aprobacion/${id}`).then((res) => res.data);

// DELETE /flujos-aprobacion?entidad= — limpia todos los pasos de la entidad (admin empresa)
export const limpiarFlujo = (entidad = "solicitud") =>
  axiosClient.delete(`/flujos-aprobacion`, { params: { entidad } }).then((res) => res.data);

// Superadmin
export const getFlujosAdmin = (empresaId) =>
  axiosClient.get("/admin/flujos", { params: { empresa_id: empresaId } }).then((res) => res.data);

export const guardarFlujosAdmin = (payload) =>
  axiosClient.post("/admin/flujos", payload).then((res) => res.data);

export const eliminarPasoFlujoAdmin = (id) =>
  axiosClient.delete(`/admin/flujos/${id}`).then((res) => res.data);