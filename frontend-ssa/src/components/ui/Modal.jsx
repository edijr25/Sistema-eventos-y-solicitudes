import Icon from "./Icon";

const SIZES = {
  md: "max-w-md",
  lg: "max-w-2xl",
  xl: "max-w-3xl",
};

/**
 * Modal controlado: overlay oscuro (ambos modos), panel surface con
 * scroll interno, header con título font-display y botón ✕.
 * El padre decide cuándo mostrarlo (`open`) y qué hacer al cerrar (`onClose`).
 */
export default function Modal({ open, onClose, title, size = "md", children }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div
        role="dialog"
        aria-modal="true"
        className={`max-h-[85vh] w-full ${SIZES[size]} overflow-y-auto rounded-lg border border-line bg-surface p-6 shadow-xl`}
      >
        <header className="mb-5 flex items-start justify-between gap-4 border-b border-line pb-4">
          <h2 className="flex min-w-0 flex-wrap items-center gap-2 font-display text-2xl font-semibold uppercase tracking-wide text-ink">
            {title}
          </h2>
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="-m-1 shrink-0 rounded-md p-1 text-muted transition-colors hover:bg-surface-alt hover:text-ink"
          >
            <Icon name="x" className="h-5 w-5" />
          </button>
        </header>
        {children}
      </div>
    </div>
  );
}