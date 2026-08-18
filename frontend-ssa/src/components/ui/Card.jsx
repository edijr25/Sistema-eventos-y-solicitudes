export default function Card({ children, className = "", ...rest }) {
  return (
    <div
      className={`rounded-lg border border-line bg-surface shadow-sm ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}