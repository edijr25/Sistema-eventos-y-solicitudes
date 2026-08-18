/**
 * Etiqueta técnica (estilo parte/etiqueta de planta): mono, uppercase.
 * Variantes sólidas por estado; el texto usa tinta carbón oscuro (#10161C)
 * sobre el color en AMBOS modos (regla "negro sobre color", señalética).
 */
const VARIANTS = {
  success: "bg-success text-success-ink",
  danger: "bg-danger text-danger-ink",
  info: "bg-info text-info-ink",
  violet: "bg-violet text-violet-ink",
  warning: "bg-accent text-accent-ink",
  neutral: "bg-surface-alt text-muted",
  accent: "bg-accent text-accent-ink",
};

export default function Badge({ variant = "neutral", className = "", children }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-[3px] px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider ${VARIANTS[variant]} ${className}`}
    >
      {children}
    </span>
  );
}