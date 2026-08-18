import Badge from "../../components/ui/Badge";
import { Table, THead, Th, Td, Tr } from "../../components/ui/Table";

/**
 * Tabla compartida de auditoría (violet). Se usa en AuditoriaList (empresa)
 * y AdminAuditoria (global). La columna "Empresa" es opcional.
 */
export default function AuditoriaTable({ items, showEmpresa = false }) {
  if (items.length === 0) {
    return <p className="p-6 text-sm text-muted">Sin operaciones registradas en este período.</p>;
  }

  const formatFecha = (fecha) =>
    new Date(fecha).toLocaleDateString("es-AR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <Table>
      <THead>
        <Tr>
          <Th>Fecha</Th>
          {showEmpresa && <Th>Empresa</Th>}
          <Th>Usuario</Th>
          <Th>Acción</Th>
          <Th>Entidad</Th>
          <Th>Detalle</Th>
        </Tr>
      </THead>
      <tbody>
        {items.map((a) => (
          <Tr key={a.id} className="hover:bg-surface-alt">
            <Td className="whitespace-nowrap font-mono text-xs text-muted">{formatFecha(a.fecha)}</Td>
            {showEmpresa && <Td className="font-mono text-xs text-muted">{a.empresa_id ?? "—"}</Td>}
            <Td className="text-ink">{a.actor_nombre}</Td>
            <Td>
              <Badge variant="violet">{a.accion}</Badge>
            </Td>
            <Td className="font-mono text-xs text-muted">
              {a.entidad_tipo}
              {a.entidad_id != null ? ` #${a.entidad_id}` : ""}
            </Td>
            <Td className="max-w-md truncate text-ink">{a.detalle}</Td>
          </Tr>
        ))}
      </tbody>
    </Table>
  );
}