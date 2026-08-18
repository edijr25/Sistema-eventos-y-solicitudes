import axiosClient from "./axiosClient";

/**
 * Capa de acceso a datos para la consola de administración (superadmin).
 * Todos los endpoints exigen rol "superadmin" (403 en caso contrario).
 * El backend resuelve la autorización a partir del JWT; el frontend nunca
 * debe enviar rol ni empresa_id de forma explícita para forzar acceso.
 */

// GET /admin/dashboard
export const getDashboardAdmin = () =>
  axiosClient.get("/admin/dashboard").then((res) => res.data);

// GET /admin/empresas
export const getEmpresasAdmin = () =>
  axiosClient.get("/admin/empresas").then((res) => res.data);

// POST /admin/empresas
// payload: { nombre, plan, licencia_vencimiento? }
export const crearEmpresa = (payload) =>
  axiosClient.post("/admin/empresas", payload).then((res) => res.data);

// PATCH /admin/empresas/:id
// payload parcial: { nombre?, estado?, plan?, licencia_vencimiento? }
export const actualizarEmpresa = (id, payload) =>
  axiosClient.patch(`/admin/empresas/${id}`, payload).then((res) => res.data);

// GET /admin/empresas/:id
// Devuelve el detalle completo: empresa + usuarios (sin password) + counts de actividad.
export const getEmpresaDetalle = (id) =>
  axiosClient.get(`/admin/empresas/${id}`).then((res) => res.data);

// GET /admin/usuarios
export const getUsuariosAdmin = () =>
  axiosClient.get("/admin/usuarios").then((res) => res.data);

// POST /admin/usuarios
// payload: { nombre, email, password, rol, empresa_id? }
export const crearUsuarioAdmin = (payload) =>
  axiosClient.post("/admin/usuarios", payload).then((res) => res.data);

// PATCH /admin/usuarios/:id
// payload parcial: { nombre?, email?, rol?, empresa_id?, password? }
export const actualizarUsuarioAdmin = (id, payload) =>
  axiosClient.patch(`/admin/usuarios/${id}`, payload).then((res) => res.data);

// GET /admin/licencias
export const getLicenciasAdmin = () =>
  axiosClient.get("/admin/licencias").then((res) => res.data);