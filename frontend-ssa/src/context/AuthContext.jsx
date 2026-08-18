import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { loginRequest } from "../api/auth.api";

/**
 * Forma del contexto:
 * {
 *   user: { id, nombre, email, empresa_id, rol } | null,
 *   token: string | null,
 *   isAuthenticated: boolean,
 *   isLoading: boolean,          // true mientras se hidrata la sesión desde localStorage
 *   login: (email, password) => Promise<void>,
 *   logout: () => void,
 * }
 */
const AuthContext = createContext(undefined);

const TOKEN_KEY = "ssa_token";
const USER_KEY = "ssa_user";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Hidratar la sesión al montar la app (recarga de página, F5, etc.)
  useEffect(() => {
    const storedToken = localStorage.getItem(TOKEN_KEY);
    const storedUser = localStorage.getItem(USER_KEY);

    if (storedToken && storedUser) {
      try {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      } catch {
        // Datos corruptos en localStorage: limpiar y forzar re-login
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email, password) => {
    const { token: newToken, user: newUser } = await loginRequest(email, password);

    // newUser debe incluir empresa_id: es lo que el backend usa para
    // filtrar todo lo que este usuario vea/cree en la plataforma.
    localStorage.setItem(TOKEN_KEY, newToken);
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));

    setToken(newToken);
    setUser(newUser);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      isLoading,
      login,
      logout,
    }),
    [user, token, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Hook de conveniencia: evita importar useContext + AuthContext en cada componente.
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (ctx === undefined) {
    throw new Error("useAuth debe usarse dentro de un <AuthProvider>");
  }
  return ctx;
}
