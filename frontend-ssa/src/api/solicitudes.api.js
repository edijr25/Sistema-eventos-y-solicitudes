import axiosClient from "./axiosClient";

/**
 * Capa de acceso a datos para "solicitudes".
 * El backend filtra automáticamente por empresa_id a partir del JWT,
 * por lo que el frontend NUNCA debe enviar empresa_id manualmente.
 */

// GET /solicitudes
export const getSolicitudes = () =>
  axiosClient.get("/solicitudes").then((res) => res.data);

// POST /solicitudes
// payload: { titulo, tipo, descripcion, prioridad }
// solicitante, estado y empresa_id los asigna el backend desde el JWT.
export const crearSolicitud = (payload) =>
  axiosClient.post("/solicitudes", payload).then((res) => res.data);

// PATCH /solicitudes/:id { estado: "aprobada" }
export const aprobarSolicitud = (id) =>
  axiosClient.patch(`/solicitudes/${id}`, { estado: "aprobada" }).then((res) => res.data);

// PATCH /solicitudes/:id { estado: "rechazada" }
export const rechazarSolicitud = (id) =>
  axiosClient.patch(`/solicitudes/${id}`, { estado: "rechazada" }).then((res) => res.data);

// PATCH /solicitudes/:id { estado: <estado_destino> } — avance por flujo de aprobación.
// El backend valida el rol del usuario y el orden de pasos.
export const actualizarSolicitudPaso = (id, { estado }) =>
  axiosClient.patch(`/solicitudes/${id}`, { estado }).then((res) => res.data);

// GET /solicitudes/:id/comentarios
export const getComentariosSolicitud = (id) =>
  axiosClient.get(`/solicitudes/${id}/comentarios`).then((res) => res.data);

// POST /solicitudes/:id/comentarios
export const crearComentarioSolicitud = (id, contenido) =>
  axiosClient.post(`/solicitudes/${id}/comentarios`, { contenido }).then((res) => res.data);
