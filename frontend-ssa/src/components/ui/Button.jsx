const VARIANTS = {
  primary: "bg-accent text-accent-ink hover:bg-accent-hover",
  secondary: "border border-line bg-surface text-ink hover:bg-surface-alt",
  danger: "bg-danger text-danger-ink hover:bg-danger-hover",
  success: "bg-success text-success-ink hover:bg-success-hover",
  info: "bg-info text-info-ink hover:bg-info-hover",
  violet: "bg-violet text-violet-ink hover:bg-violet-hover",
  dark: "bg-carbon text-slate-100 hover:bg-sidebar-hover",
  ghost: "text-ink hover:bg-surface-alt",
};

const SIZES = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
};

export default function Button({
  variant = "primary",
  size = "md",
  className = "",
  ...rest
}) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:pointer-events-none disabled:opacity-60 ${SIZES[size]} ${VARIANTS[variant]} ${className}`}
      {...rest}
    />
  );
}