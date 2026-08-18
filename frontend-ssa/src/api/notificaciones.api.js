import axiosClient from "./axiosClient";

/**
 * Capa de acceso a datos de Notificaciones.
 * El backend filtra por empresa_id a partir del JWT y genera los
 * vencimientos SLA de forma lazy al leer (D1).
 */

// GET /notificaciones -> { items, no_leidas }
export const getNotificaciones = () =>
  axiosClient.get("/notificaciones").then((res) => res.data);

// PATCH /notificaciones/:id — marcar una como leída
export const marcarLeida = (id) =>
  axiosClient.patch(`/notificaciones/${id}`).then((res) => res.data);

// PATCH /notificaciones — marcar todas como leídas
export const marcarTodasLeidas = () =>
  axiosClient.patch("/notificaciones").then((res) => res.data);