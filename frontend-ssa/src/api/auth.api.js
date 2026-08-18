import axiosClient from "./axiosClient";

/**
 * POST /auth/login
 * Espera { token, user: { id, nombre, email, empresa_id, rol } } en la respuesta.
 */
export const loginRequest = (email, password) =>
  axiosClient.post("/auth/login", { email, password }).then((res) => res.data);

/**
 * GET /auth/me
 * Útil para revalidar la sesión al recargar la app (ej: refrescar datos del usuario).
 */
export const fetchCurrentUser = () =>
  axiosClient.get("/auth/me").then((res) => res.data);
