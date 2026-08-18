import { useEffect, useState, useCallback } from "react";
import { getDashboardAdmin } from "../../api/admin.api";
import Card from "../../components/ui/Card";
import KpiCard from "../../components/ui/KpiCard";
import { Table, THead, Th, Td, Tr } from "../../components/ui/Table";

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const res = await getDashboardAdmin();
      setData(res);
    } catch (err) {
      setError("No se pudo cargar el panel de administración. Reintentá más tarde.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (isLoading) {
    return <p className="text-sm text-muted">Cargando panel de administración…</p>;
  }

  if (error) {
    return <p className="text-sm text-danger">{error}</p>;
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        <KpiCard icon="empresa" label="Total de empresas" value={data.total_empresas} />
        <KpiCard icon="check" label="Empresas activas" value={data.empresas_activas} />
        <KpiCard icon="x" label="Empresas inactivas" value={data.empresas_inactivas} />
        <KpiCard icon="clock" label="Licencias por vencer" value={data.licencias_por_vencer} />
        <KpiCard icon="alert" label="Licencias vencidas" value={data.licencias_vencidas} />
        <KpiCard icon="usuarios" label="Total de usuarios" value={data.total_usuarios} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="p-4">
          <h3 className="text-sm font-medium text-ink">Usuarios por empresa</h3>
          {data.usuarios_por_empresa.length === 0 ? (
            <p className="mt-4 text-sm text-muted">No hay usuarios cargados.</p>
          ) : (
            <div className="mt-4">
              <Table>
                <THead>
                  <Tr>
                    <Th>Empresa</Th>
                    <Th>Cantidad de usuarios</Th>
                  </Tr>
                </THead>
                <tbody>
                  {data.usuarios_por_empresa.map((row) => (
                    <Tr key={row.empresa_id} className="hover:bg-surface-alt">
                      <Td className="text-ink">{row.empresa_nombre}</Td>
                      <Td className="font-mono text-muted">{row.cantidad}</Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Card>

        <Card className="p-4">
          <h3 className="text-sm font-medium text-ink">Planes contratados</h3>
          <div className="mt-4 flex items-center gap-6">
            <div>
              <p className="text-sm text-muted">Básico</p>
              <p className="mt-1 font-display text-3xl font-bold text-ink">
                {data.planes?.basico ?? 0}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted">Pro</p>
              <p className="mt-1 font-display text-3xl font-bold text-violet">
                {data.planes?.pro ?? 0}
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}