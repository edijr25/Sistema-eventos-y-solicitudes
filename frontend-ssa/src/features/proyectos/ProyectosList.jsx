import { useEffect, useState, useCallback } from "react";
import { getProyectos } from "../../api/proyectos.api";
import { EstadoProyectoBadge } from "./ProyectoBadges";
import ProyectoFormModal from "./ProyectoFormModal";
import ProyectoDetalleModal from "./ProyectoDetalleModal";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import { Table, THead, Th, Td, Tr } from "../../components/ui/Table";

export default function ProyectosList() {
  const [proyectos, setProyectos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [detalleProyecto, setDetalleProyecto] = useState(null);

  const loadProyectos = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      // El backend ya filtra por empresa_id según el JWT del interceptor.
      const data = await getProyectos();
      setProyectos(data);
    } catch (err) {
      setError("No se pudieron cargar los proyectos. Reintentá más tarde.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProyectos();
  }, [loadProyectos]);

  const handleCreated = (nuevoProyecto) => {
    // Actualización optimista de la lista sin volver a pegarle a la API.
    setProyectos((prev) => [nuevoProyecto, ...prev]);
  };

  const handleEstadoChange = (updated) => {
    // Actualización optimista de la lista sin volver a pegarle a la API.
    setProyectos((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    setDetalleProyecto(updated);
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between border-l-4 border-success pl-4">
        <div>
          <h1 className="font-display text-2xl font-semibold uppercase tracking-wide text-ink">
            Proyectos
          </h1>
          <p className="text-sm text-muted">
            Tareas y proyectos en curso de tu empresa
          </p>
        </div>
        <Button variant="success" onClick={() => setIsFormOpen(true)}>+ Nuevo proyecto</Button>
      </div>

      <Card className="overflow-hidden">
        {isLoading ? (
          <p className="p-6 text-sm text-muted">Cargando proyectos…</p>
        ) : error ? (
          <p className="p-6 text-sm text-danger">{error}</p>
        ) : proyectos.length === 0 ? (
          <p className="p-6 text-sm text-muted">
            Todavía no hay proyectos cargados. Creá el primero con el botón de arriba.
          </p>
        ) : (
          <Table>
            <THead>
              <Tr>
                <Th>Título</Th>
                <Th>Responsable</Th>
                <Th>Fecha límite</Th>
                <Th>Estado</Th>
              </Tr>
            </THead>
            <tbody>
              {proyectos.map((p) => (
                <Tr
                  key={p.id}
                  onClick={() => setDetalleProyecto(p)}
                  className="cursor-pointer transition-colors hover:bg-surface-alt"
                >
                  <Td className="max-w-xs truncate text-ink">{p.titulo}</Td>
                  <Td className="text-muted">{p.responsable}</Td>
                  <Td className="font-mono text-xs text-muted">
                    {p.fecha_limite
                      ? new Date(p.fecha_limite).toLocaleDateString("es-AR")
                      : "—"}
                  </Td>
                  <Td>
                    <EstadoProyectoBadge estado={p.estado} />
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>

      <ProyectoFormModal
        open={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onCreated={handleCreated}
      />

      <ProyectoDetalleModal
        proyecto={detalleProyecto}
        open={!!detalleProyecto}
        onClose={() => setDetalleProyecto(null)}
        onEstadoChange={handleEstadoChange}
      />
    </div>
  );
}