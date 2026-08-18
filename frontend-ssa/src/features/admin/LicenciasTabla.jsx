import { useEffect, useState, useCallback } from "react";
import { getLicenciasAdmin } from "../../api/admin.api";
import { LicenciaBadge, PlanBadge } from "./AdminBadges";
import Card from "../../components/ui/Card";
import { Table, THead, Th, Td, Tr } from "../../components/ui/Table";

export default function LicenciasTabla() {
  const [licencias, setLicencias] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadLicencias = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const data = await getLicenciasAdmin();
      setLicencias(data);
    } catch (err) {
      setError("No se pudieron cargar las licencias. Reintentá más tarde.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLicencias();
  }, [loadLicencias]);

  return (
    <Card className="overflow-hidden">
      {isLoading ? (
        <p className="p-6 text-sm text-muted">Cargando licencias…</p>
      ) : error ? (
        <p className="p-6 text-sm text-danger">{error}</p>
      ) : licencias.length === 0 ? (
        <p className="p-6 text-sm text-muted">No hay licencias cargadas.</p>
      ) : (
        <Table>
          <THead>
            <Tr>
              <Th>Empresa</Th>
              <Th>Plan</Th>
              <Th>Estado de licencia</Th>
              <Th>Vencimiento</Th>
              <Th>Días restantes</Th>
            </Tr>
          </THead>
          <tbody>
            {licencias.map((l) => (
              <Tr key={l.empresa_id} className="hover:bg-surface-alt">
                <Td className="text-ink">{l.empresa_nombre}</Td>
                <Td>
                  <PlanBadge plan={l.plan} />
                </Td>
                <Td>
                  <LicenciaBadge estado_licencia={l.estado_licencia} />
                </Td>
                <Td className="font-mono text-xs text-muted">
                  {l.licencia_vencimiento
                    ? new Date(l.licencia_vencimiento).toLocaleDateString("es-AR")
                    : "—"}
                </Td>
                <Td className="font-mono text-xs text-muted">
                  {l.estado_licencia === "vencida" || l.estado_licencia === "inactiva"
                    ? "—"
                    : l.dias_restantes ?? "—"}
                </Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      )}
    </Card>
  );
}