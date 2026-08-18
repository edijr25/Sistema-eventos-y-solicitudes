export function Table({ children, className = "" }) {
  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="w-full text-left text-sm">{children}</table>
    </div>
  );
}

export function THead({ children }) {
  return (
    <thead className="border-b border-line bg-surface-alt text-muted">{children}</thead>
  );
}

export function Th({ children, className = "" }) {
  return (
    <th
      className={`px-4 py-3 font-mono text-[11px] font-medium uppercase tracking-widest ${className}`}
    >
      {children}
    </th>
  );
}

export function Td({ children, className = "" }) {
  return <td className={`px-4 py-3 ${className}`}>{children}</td>;
}

export function Tr({ children, className = "", ...rest }) {
  return (
    <tr className={`border-b border-line last:border-0 ${className}`} {...rest}>
      {children}
    </tr>
  );
}