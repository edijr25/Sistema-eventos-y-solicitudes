import axiosClient from "./axiosClient";

/**
 * Capa de acceso a datos para "reportes_sucesos".
 * El backend filtra automáticamente por empresa_id a partir del JWT,
 * por lo que el frontend NUNCA debe enviar empresa_id manualmente:
 * eso evita que un usuario pueda forzar el acceso a datos de otra empresa.
 */

// GET /sucesos?tipo=&nivel_gravedad=&estado=
export const getSucesos = (filters = {}) =>
  axiosClient.get("/sucesos", { params: filters }).then((res) => res.data);

// GET /sucesos/:id
export const getSucesoById = (id) =>
  axiosClient.get(`/sucesos/${id}`).then((res) => res.data);

// POST /sucesos
// payload: { tipo, nivel_gravedad, descripcion, area?, fecha? }
export const createSuceso = (payload) =>
  axiosClient.post("/sucesos", payload).then((res) => res.data);

// PATCH /sucesos/:id
export const updateSuceso = (id, payload) =>
  axiosClient.patch(`/sucesos/${id}`, payload).then((res) => res.data);

// GET /sucesos/:id/comentarios
export const getComentarios = (sucesoId) =>
  axiosClient.get(`/sucesos/${sucesoId}/comentarios`).then((res) => res.data);

// POST /sucesos/:id/comentarios
export const crearComentario = (sucesoId, contenido) =>
  axiosClient.post(`/sucesos/${sucesoId}/comentarios`, { contenido }).then((res) => res.data);
