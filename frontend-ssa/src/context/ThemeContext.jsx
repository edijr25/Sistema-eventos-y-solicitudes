import { createContext, useCallback, useContext, useEffect, useState } from "react";

/**
 * Tema claro/oscuro de la app.
 * - Persistencia: localStorage "ssa_theme" ("light" | "dark").
 * - Default: preferencia del sistema (prefers-color-scheme).
 * - Aplica la clase "dark" en <html> (requiere darkMode: "class" en Tailwind).
 *
 * Forma del contexto: { theme, toggleTheme }
 */
const ThemeContext = createContext(undefined);

const STORAGE_KEY = "ssa_theme";

function getInitialTheme() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark") return stored;
    if (window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
  } catch {
    // localStorage no disponible (modo privado, etc.): queda en light.
  }
  return "light";
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Sin persistencia disponible: el tema sigue activo en la sesión.
    }
  }, [theme]);

  const toggleTheme = useCallback(
    () => setTheme((prev) => (prev === "dark" ? "light" : "dark")),
    []
  );

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (ctx === undefined) {
    throw new Error("useTheme debe usarse dentro de un <ThemeProvider>");
  }
  return ctx;
}