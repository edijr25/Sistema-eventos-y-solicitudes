import { useEffect, useState, useCallback } from "react";
import { getSla } from "../../api/sla.api";
import { useAuth } from "../../context/AuthContext";
import { SlaBadge, EntidadTipoLabel } from "./SlaBadges";
import SlaConfigModal from "./SlaConfigModal";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import KpiCard from "../../components/ui/KpiCard";
import { Table, THead, Th, Td, Tr } from "../../components/ui/Table";

const KPI_ACCENT = {
  en_plazo: "text-success",
  por_vencer: "text-accent",
  vencido: "text-danger",
};

/**
 * Vista SLA (módulo ámbar): KPIs + tabla de vencimientos derivados.
 * Configuración solo para admin empresa (SLA-1).
 */
export default function SlaView() {
  const { user } = useAuth();
  const isAdminEmpresa = user?.rol === "admin" || user?.rol === "superadmin";
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isConfigOpen, setIsConfigOpen] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const res = await getSla();
      setData(res);
    } catch (err) {
      setError("No se pudieron cargar los vencimientos SLA. Reintentá más tarde.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (isLoading) {
    return <p className="text-sm text-muted">Cargando SLA…</p>;
  }

  if (error) {
    return <p className="text-sm text-danger">{error}</p>;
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
    <div>
      <div className="mb-6 flex items-center justify-between border-l-4 border-accent pl-4">
        <div>
          <h1 className="font-display text-2xl font-semibold uppercase tracking-wide text-ink">
            SLA y vencimientos
          </h1>
          <p className="text-sm text-muted">
            Plazos de respuesta y resolución por tipo de entidad
          </p>
        </div>
        {isAdminEmpresa && (
          <Button onClick={() => setIsConfigOpen(true)}>Configurar SLA</Button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        <KpiCard icon="check" label="En plazo" value={data.counts.en_plazo} accent={KPI_ACCENT.en_plazo} />
        <KpiCard icon="clock" label="Por vencer" value={data.counts.por_vencer} accent={KPI_ACCENT.por_vencer} />
        <KpiCard icon="alert" label="Vencidos" value={data.counts.vencido} accent={KPI_ACCENT.vencido} />
      </div>

      <Card className="mt-6 overflow-hidden">
        {data.items.length === 0 ? (
          <p className="p-6 text-sm text-muted">
            No hay entidades con SLA configurado. {isAdminEmpresa ? "Configurá plazos con el botón de arriba." : "Consultá al administrador de tu empresa."}
          </p>
        ) : (
          <Table>
            <THead>
              <Tr>
                <Th>Entidad</Th>
                <Th>Título</Th>
                <Th>Estado</Th>
                <Th>Venc. respuesta</Th>
                <Th>Venc. resolución</Th>
                <Th>SLA</Th>
              </Tr>
            </THead>
            <tbody>
              {data.items.map((i) => (
                <Tr key={`${i.entidad_tipo}-${i.entidad_id}`} className="hover:bg-surface-alt">
                  <Td>
                    <EntidadTipoLabel tipo={i.entidad_tipo} />
                    <span className="font-mono text-xs text-muted"> #{i.entidad_id}</span>
                  </Td>
                  <Td className="max-w-sm truncate text-ink">{i.titulo}</Td>
                  <Td className="font-mono text-xs text-muted">{i.estado}</Td>
                  <Td className="whitespace-nowrap font-mono text-xs text-muted">
                    {formatFecha(i.sla_vencimiento_respuesta)}
                  </Td>
                  <Td className="whitespace-nowrap font-mono text-xs text-muted">
                    {formatFecha(i.sla_vencimiento_resolucion)}
                  </Td>
                  <Td>
                    <SlaBadge estado={i.sla_estado} />
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>

      <SlaConfigModal
        open={isConfigOpen}
        onClose={() => setIsConfigOpen(false)}
        onSaved={load}
      />
    </div>
  );
}