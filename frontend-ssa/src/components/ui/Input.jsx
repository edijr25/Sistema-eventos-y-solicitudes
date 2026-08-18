const base =
  "w-full rounded-md border bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted transition-colors focus:outline-none focus:ring-2 focus:ring-accent/25";

export function inputClassName({ invalid = false, className = "" } = {}) {
  return `${base} ${
    invalid ? "border-danger focus:border-danger" : "border-line focus:border-accent"
  } ${className}`;
}

export function Input({ invalid, className, ...rest }) {
  return <input className={inputClassName({ invalid, className })} {...rest} />;
}

export function Select({ invalid, className, children, ...rest }) {
  return (
    <select className={inputClassName({ invalid, className: `${className} capitalize` })} {...rest}>
      {children}
    </select>
  );
}

export function Textarea({ invalid, className, ...rest }) {
  return <textarea className={inputClassName({ invalid, className })} {...rest} />;
}