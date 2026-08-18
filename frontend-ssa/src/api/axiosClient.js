import axios from "axios";

/**
 * Cliente Axios centralizado.
 * Todas las llamadas a la API del backend (Node.js + Express) deben
 * hacerse a través de esta instancia para garantizar que el token JWT
 * viaje en cada request y que los errores de sesión se manejen en un
 * solo lugar.
 */
const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Interceptor de REQUEST
 * Inyecta el header Authorization: Bearer <token> en cada petición
 * saliente, leyendo el token desde localStorage.
 *
 * Nota: se usa localStorage por simplicidad. Si el requisito de
 * seguridad es más estricto (mitigar XSS), migrar a un modelo de
 * cookie httpOnly + refresh token manejado por el backend.
 */
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("ssa_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Interceptor de RESPONSE
 * Centraliza el manejo de errores de autenticación/autorización.
 * - 401: token vencido o inválido -> forzar logout y redirigir a /login
 * - 403: usuario autenticado pero sin permisos sobre el recurso/empresa
 */
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;

    if (status === 401) {
      localStorage.removeItem("ssa_token");
      localStorage.removeItem("ssa_user");
      // Evita loops si ya estamos en /login
      if (window.location.pathname !== "/login") {
        window.location.assign("/login");
      }
    }

    if (status === 403) {
      console.warn("Acceso denegado: el usuario no tiene permisos sobre este recurso.");
    }

    return Promise.reject(error);
  }
);

export default axiosClient;
