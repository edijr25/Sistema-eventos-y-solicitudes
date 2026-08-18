import axiosClient from "./axiosClient";

/**
 * Capa de acceso a datos para "proyectos".
 * El backend filtra automáticamente por empresa_id a partir del JWT,
 * por lo que el frontend NUNCA debe enviar empresa_id manualmente.
 */

// GET /proyectos
export const getProyectos = () =>
  axiosClient.get("/proyectos").then((res) => res.data);

// POST /proyectos
// payload: { titulo, descripcion, fecha_limite? }
// estado, responsable y empresa_id los asigna el backend desde el JWT.
export const crearProyecto = (payload) =>
  axiosClient.post("/proyectos", payload).then((res) => res.data);

// PATCH /proyectos/:id { estado }
export const actualizarProyecto = (id, payload) =>
  axiosClient.patch(`/proyectos/${id}`, payload).then((res) => res.data);

// GET /proyectos/:id/comentarios
export const getComentariosProyecto = (id) =>
  axiosClient.get(`/proyectos/${id}/comentarios`).then((res) => res.data);

// POST /proyectos/:id/comentarios
export const crearComentarioProyecto = (id, contenido) =>
  axiosClient.post(`/proyectos/${id}/comentarios`, { contenido }).then((res) => res.data);