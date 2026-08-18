import axiosClient from "./axiosClient";

/**
 * Capa de acceso a datos de Adjuntos (simulados, base64 en memoria).
 * entidadTipo ∈ { sucesos, solicitudes, proyectos }.
 */

// GET /:entidadTipo/:id/adjuntos — metadata (sin base64)
export const getAdjuntos = (entidadTipo, entidadId) =>
  axiosClient.get(`/${entidadTipo}/${entidadId}/adjuntos`).then((res) => res.data);

// POST /:entidadTipo/:id/adjuntos — { nombre, tipo, tamaño, base64 }
export const subirAdjunto = (entidadTipo, entidadId, payload) =>
  axiosClient.post(`/${entidadTipo}/${entidadId}/adjuntos`, payload).then((res) => res.data);

// GET /adjuntos/:id/descargar — { nombre, tipo, base64 }
export const descargarAdjunto = (adjuntoId) =>
  axiosClient.get(`/adjuntos/${adjuntoId}/descargar`).then((res) => res.data);