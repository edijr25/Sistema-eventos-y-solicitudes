import { useEffect, useState, useCallback } from "react";
import { getSucesos, updateSuceso } from "../../api/sucesos.api";
import { GravedadBadge, TipoBadge, EstadoSucesoBadge } from "./SucesoBadges";
import SucesoFormModal from "./SucesoFormModal";
import SucesoDetalleModal from "./SucesoDetalleModal";
import { useAuth } from "../../context/AuthContext";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import { Table, THead, Th, Td, Tr } from "../../components/ui/Table";

export default function SucesosList() {
  const { user } = useAuth();
  const isAdmin = user?.rol === "admin";
  const [sucesos, setSucesos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [closingId, setClosingId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [detalleSuceso, setDetalleSuceso] = useState(null);

  const loadSucesos = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      // El backend ya filtra por empresa_id según el JWT del interceptor.
      const data = await getSucesos();
      setSucesos(data);
    } catch (err) {
      setError("No se pudieron cargar los sucesos. Reintentá más tarde.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSucesos();
  }, [loadSucesos]);

  const handleCreated = (nuevoSuceso) => {
    // Actualización optimista de la lista sin volver a pegarle a la API.
    setSucesos((prev) => [nuevoSuceso, ...prev]);
  };

  const handleClose = async (id) => {
    setClosingId(id);
    setActionError("");
    try {
      await updateSuceso(id, { estado: "cerrado" });
      // Actualización optimista de la lista sin volver a pegarle a la API.
      setSucesos((prev) => prev.map((s) => (s.id === id ? { ...s, estado: "cerrado" } : s)));
    } catch (err) {
      if (err?.response?.status === 403) {
        setActionError("Solo los administradores pueden cerrar sucesos.");
      } else {
        setActionError("No se pudo cerrar el suceso. Reintentá más tarde.");
      }
    } finally {
      setClosingId(null);
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between border-l-4 border-accent pl-4">
        <div>
          <h1 className="font-display text-2xl font-semibold uppercase tracking-wide text-ink">
            Registro de sucesos
          </h1>
          <p className="text-sm text-muted">
            Observaciones, incidentes y accidentes reportados por tu empresa
          </p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>+ Registrar suceso</Button>
      </div>

      <Card className="overflow-hidden">
        {isLoading ? (
          <p className="p-6 text-sm text-muted">Cargando sucesos…</p>
        ) : error ? (
          <p className="p-6 text-sm text-danger">{error}</p>
        ) : sucesos.length === 0 ? (
          <p className="p-6 text-sm text-muted">
            Todavía no hay sucesos registrados. Registrá el primero con el botón de arriba.
          </p>
        ) : (
          <>
            {actionError && <p className="border-b border-line px-4 py-3 text-sm text-danger">{actionError}</p>}
            <Table>
              <THead>
                <Tr>
                  <Th>Fecha</Th>
                  <Th>Tipo</Th>
                  <Th>Gravedad</Th>
                  <Th>Descripción</Th>
                  <Th>Estado</Th>
                  <Th>Acciones</Th>
                </Tr>
              </THead>
              <tbody>
                {sucesos.map((s) => (
                  <Tr
                    key={s.id}
                    onClick={() => setDetalleSuceso(s)}
                    className="cursor-pointer transition-colors hover:bg-surface-alt"
                  >
                    <Td className="font-mono text-xs text-muted">
                      {new Date(s.fecha || s.created_at).toLocaleDateString("es-AR")}
                    </Td>
                    <Td>
                      <TipoBadge tipo={s.tipo} />
                    </Td>
                    <Td>
                      <GravedadBadge nivel={s.nivel_gravedad} />
                    </Td>
                    <Td className="max-w-xs truncate text-ink">{s.descripcion}</Td>
                    <Td>
                      <EstadoSucesoBadge estado={s.estado} />
                    </Td>
                    <Td>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDetalleSuceso(s);
                          }}
                        >
                          Comentar
                        </Button>
                        {isAdmin && s.estado !== "cerrado" && (
                          <Button
                            size="sm"
                            variant="dark"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleClose(s.id);
                            }}
                            disabled={closingId === s.id}
                          >
                            {closingId === s.id ? "Cerrando…" : "Cerrar"}
                          </Button>
                        )}
                      </div>
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          </>
        )}
      </Card>

      <SucesoFormModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreated={handleCreated}
      />

      <SucesoDetalleModal
        suceso={detalleSuceso}
        open={!!detalleSuceso}
        onClose={() => setDetalleSuceso(null)}
      />
    </div>
  );
}