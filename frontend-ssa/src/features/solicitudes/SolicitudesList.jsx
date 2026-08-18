import { useEffect, useState, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  getSolicitudes,
  aprobarSolicitud,
  rechazarSolicitud,
  actualizarSolicitudPaso,
} from "../../api/solicitudes.api";
import { getFlujos } from "../../api/flujos.api";
import { EstadoSolicitudBadge, PrioridadBadge } from "./SolicitudBadges";
import SolicitudDetalleModal from "./SolicitudDetalleModal";
import SolicitudFormModal from "./SolicitudFormModal";
import FlujoConfigModal from "./FlujoConfigModal";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import { Table, THead, Th, Td, Tr } from "../../components/ui/Table";

const GRUPOS = [
  { estado: "pendiente", titulo: "Pendientes" },
  { estado: "aprobada", titulo: "Aprobadas" },
  { estado: "rechazada", titulo: "Rechazadas" },
];

const ESTADO_LABEL = {
  aprobada: "Aprobar",
  rechazada: "Rechazar",
};

/**
 * ¿El usuario actual puede ejecutar este paso del flujo?
 * Debe tener el rol requerido y, si el paso exige aprobador, ser ese usuario.
 */
function puedeEjecutar(user, paso) {
  return (
    user?.rol === paso.rol_requerido &&
    (!paso.aprobador_id || user?.id === paso.aprobador_id)
  );
}

function SolicitudesTable({ solicitudes, flujos, isUpdating, onAction, onSelect }) {
  const { user } = useAuth();

  return (
    <Table>
      <THead>
        <Tr>
          <Th>Título</Th>
          <Th>Tipo</Th>
          <Th>Solicitante</Th>
          <Th>Fecha</Th>
          <Th>Prioridad</Th>
          <Th>Estado</Th>
          <Th>Acciones</Th>
        </Tr>
      </THead>
      <tbody>
        {solicitudes.map((s) => {
          const pasoActivo = flujos.find((p) => p.orden === (s.paso_actual || 1));
          const puedeEjecutarPaso =
            s.estado === "pendiente" && pasoActivo && puedeEjecutar(user, pasoActivo);

          return (
            <Tr
              key={s.id}
              onClick={() => onSelect(s)}
              className="cursor-pointer transition-colors hover:bg-surface-alt"
            >
              <Td className="max-w-xs truncate text-ink">{s.titulo}</Td>
              <Td className="text-muted">{s.tipo}</Td>
              <Td className="text-muted">{s.solicitante}</Td>
              <Td className="font-mono text-xs text-muted">
                {new Date(s.fecha).toLocaleDateString("es-AR")}
              </Td>
              <Td>
                <PrioridadBadge prioridad={s.prioridad} />
              </Td>
              <Td>
                <EstadoSolicitudBadge estado={s.estado} />
              </Td>
              <Td>
                {s.estado === "pendiente" ? (
                  <div className="flex flex-wrap gap-2">
                    {flujos.length === 0 ? (
                      <>
                        <Button
                          size="sm"
                          variant="success"
                          onClick={(e) => {
                            e.stopPropagation();
                            onAction(s.id, "aprobar");
                          }}
                          disabled={isUpdating}
                        >
                          Aprobar
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={(e) => {
                            e.stopPropagation();
                            onAction(s.id, "rechazar");
                          }}
                          disabled={isUpdating}
                        >
                          Rechazar
                        </Button>
                      </>
                    ) : pasoActivo ? (
                      puedeEjecutarPaso ? (
                        <Button
                          size="sm"
                          variant="info"
                          onClick={(e) => {
                            e.stopPropagation();
                            onAction(s.id, pasoActivo.estado_destino);
                          }}
                          disabled={isUpdating}
                        >
                          {ESTADO_LABEL[pasoActivo.estado_destino] ||
                            `Avanzar a "${pasoActivo.estado_destino}"`}
                        </Button>
                      ) : (
                        <Badge variant="neutral">
                          Paso {pasoActivo.orden}: {pasoActivo.rol_requerido}
                        </Badge>
                      )
                    ) : (
                      <Badge variant="neutral">Paso {s.paso_actual}</Badge>
                    )}
                  </div>
                ) : (
                  <span className="font-mono text-xs text-muted">
                    {s.revisado_por ? `Revisado por: ${s.revisado_por}` : "—"}
                  </span>
                )}
              </Td>
            </Tr>
          );
        })}
      </tbody>
    </Table>
  );
}

function GrupoSolicitudes({ grupo, solicitudes, flujos, isUpdating, onAction, onSelect }) {
  return (
    <Card className="overflow-hidden">
      <header className="flex items-center justify-between border-b border-line bg-surface-alt px-4 py-3">
        <h2 className="font-display text-base font-semibold uppercase tracking-wide text-ink">
          {grupo.titulo}
        </h2>
        <span className="inline-flex items-center rounded-full bg-line px-2.5 py-0.5 font-mono text-xs text-ink">
          {solicitudes.length}
        </span>
      </header>
      {solicitudes.length === 0 ? (
        <p className="p-6 text-sm text-muted">No hay solicitudes {grupo.titulo.toLowerCase()}</p>
      ) : (
        <SolicitudesTable
          solicitudes={solicitudes}
          flujos={flujos}
          isUpdating={isUpdating}
          onAction={onAction}
          onSelect={onSelect}
        />
      )}
    </Card>
  );
}

function SolicitudesHeader({ onNueva, onConfigurarFlujo, esAdminEmpresa }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-l-4 border-info pl-4">
      <div>
        <h1 className="font-display text-2xl font-semibold uppercase tracking-wide text-ink">
          Solicitudes
        </h1>
        <p className="text-sm text-muted">
          Solicitudes de tu empresa agrupadas por estado
        </p>
      </div>
      <div className="flex gap-2">
        {esAdminEmpresa && (
          <Button variant="violet" onClick={onConfigurarFlujo}>
            Configurar flujo
          </Button>
        )}
        <Button variant="info" onClick={onNueva}>+ Nueva solicitud</Button>
      </div>
    </div>
  );
}

export default function SolicitudesList() {
  const { user } = useAuth();
  const esAdminEmpresa = user?.rol === "admin";
  const [solicitudes, setSolicitudes] = useState([]);
  const [flujos, setFlujos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isFlujoOpen, setIsFlujoOpen] = useState(false);
  const [detalleSolicitud, setDetalleSolicitud] = useState(null);

  const loadSolicitudes = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      // El backend ya filtra por empresa_id según el JWT del interceptor.
      const [data, pasos] = await Promise.all([getSolicitudes(), getFlujos()]);
      setSolicitudes(data);
      setFlujos(pasos);
    } catch (err) {
      setError("No se pudieron cargar las solicitudes. Reintentá más tarde.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSolicitudes();
  }, [loadSolicitudes]);

  const handleAction = async (id, accion) => {
    setIsUpdating(true);
    setError("");
    try {
      // Con flujo activo el PATCH es flow-aware; sin flujo, aprobación simple.
      const updated =
        flujos.length === 0
          ? accion === "aprobar"
            ? await aprobarSolicitud(id)
            : await rechazarSolicitud(id)
          : await actualizarSolicitudPaso(id, { estado: accion });
      setSolicitudes((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      if (detalleSolicitud?.id === updated.id) setDetalleSolicitud(updated);
    } catch (err) {
      setError(
        err?.response?.data?.message || "No se pudo actualizar la solicitud. Reintentá más tarde."
      );
    } finally {
      setIsUpdating(false);
    }
  };

  const handleEstadoChange = (updated) => {
    // Misma actualización optimista que handleAction, disparada desde el modal.
    setSolicitudes((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    setDetalleSolicitud(updated);
  };

  const handleCreated = (nueva) => {
    // Actualización optimista de la lista sin volver a pegarle a la API.
    // Como viene con estado "pendiente", el filtro por estado la ubica en Pendientes.
    setSolicitudes((prev) => [nueva, ...prev]);
  };

  const header = (
    <SolicitudesHeader
      onNueva={() => setIsFormOpen(true)}
      onConfigurarFlujo={() => setIsFlujoOpen(true)}
      esAdminEmpresa={esAdminEmpresa}
    />
  );

  if (isLoading) {
    return <p className="text-sm text-muted">Cargando solicitudes…</p>;
  }

  if (error) {
    return (
      <div>
        {header}
        <Card className="p-6">
          <p className="text-sm text-danger">{error}</p>
        </Card>
      </div>
    );
  }

  return (
    <div>
      {header}

      {solicitudes.length === 0 && (
        <Card className="mb-6 p-6">
          <p className="text-sm text-muted">
            Todavía no hay solicitudes registradas para tu empresa.
          </p>
        </Card>
      )}

      {flujos.length > 0 && (
        <Card className="mb-6 border-l-4 border-info p-3">
          <p className="text-sm text-muted">
            Flujo de aprobación activo ({flujos.length} pasos). Las solicitudes
            pendientes avanzan paso a paso según rol.
          </p>
        </Card>
      )}

      <div className="space-y-6">
        {GRUPOS.map((grupo) => {
          const items = solicitudes.filter((s) => s.estado === grupo.estado);
          return (
            <GrupoSolicitudes
              key={grupo.estado}
              grupo={grupo}
              solicitudes={items}
              flujos={flujos}
              isUpdating={isUpdating}
              onAction={handleAction}
              onSelect={setDetalleSolicitud}
            />
          );
        })}
      </div>

      <SolicitudFormModal
        open={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onCreated={handleCreated}
      />

      <FlujoConfigModal
        open={isFlujoOpen}
        onClose={() => setIsFlujoOpen(false)}
        empresaId={user?.empresa_id}
        onChanged={loadSolicitudes}
      />

      <SolicitudDetalleModal
        solicitud={detalleSolicitud}
        open={!!detalleSolicitud}
        onClose={() => setDetalleSolicitud(null)}
        onEstadoChange={handleEstadoChange}
        flujos={flujos}
      />
    </div>
  );
}