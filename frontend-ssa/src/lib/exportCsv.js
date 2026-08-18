/**
 * Exportación CSV client-side (REP-2): sin backend, Blob + URL.createObjectURL.
 * Separador ";" (Excel/Sheets es-AR) + BOM UTF-8 para acentos.
 */
export function exportCsv({ filename = "reporte.csv", headers = [], rows = [] }) {
  const esc = (v) => {
    const s = v === null || v === undefined ? "" : String(v);
    return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };

  const lineas = [headers.map(esc).join(";")];
  rows.forEach((r) => lineas.push(r.map(esc).join(";")));

  const csv = "\uFEFF" + lineas.join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}