import { useMemo } from "react";
import { useTheme } from "../context/ThemeContext";

/**
 * Colores de tema para Recharts.
 * Resuelve los tokens CSS a colores concretos y se re-calcula al cambiar
 * el tema, para que grid/tooltip/labels sigan a la app en ambos modos.
 */
function resolveVar(name, fallback) {
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  if (!raw) return fallback;
  const parts = raw.split(/\s+/).map(Number);
  return parts.length === 3 ? `rgb(${parts[0]}, ${parts[1]}, ${parts[2]})` : raw;
}

export function useChartTheme() {
  const { theme } = useTheme();

  return useMemo(
    () => ({
      grid: resolveVar("--border", "#e3e6ea"),
      tick: resolveVar("--text-secondary", "#5b6470"),
      tooltipBg: resolveVar("--surface", "#ffffff"),
      tooltipBorder: resolveVar("--border", "#e3e6ea"),
      cursor: resolveVar("--surface-alt", "#edeff2"),
      legend: resolveVar("--text-secondary", "#5b6470"),
      pieStroke: resolveVar("--surface", "#ffffff"),
    }),
    [theme]
  );
}