import { useEffect, useState, useCallback } from "react";
import { getEmpresaDetalle, actualizarEmpresa } from "../../api/admin.api";
import { EstadoEmpresaBadge, PlanBadge, RolUsuarioBadge } from "./AdminBadges";
import AdminUsuarioFormModal from "./AdminUsuarioFormModal";
import Modal from "../../components/ui/Modal";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import { Table, THead, Th, Td, Tr } from "../../components/ui/Table";
import { Select, Input } from "../../components/ui/Input";

const PLANES = ["basico", "pro"];

/**
 * Modal controlado de detalle de empresa (superadmin).
 * Se abre al hacer clic en una fila de la tabla de empresas. Carga el
 * detalle completo (empresa + usuarios + counts) desde GET /admin/empresas/:id
 * y permite editar la licencia y gestionar los usuarios de esa empresa.
 */
export default function AdminEmpresaDetalleModal({ empresa, open, onClose, onEmpresaUpdated }) {
  const [detalle, setDetalle] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [plan, setPlan] = useState("basico");
  const [vencimiento, setVencimiento] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [apiError, setApiError] = useState("");
  const [usuarioModal, setUsuarioModal] = useState({ open: false, usuario: null });

  const empresaId = empresa?.id;

  const loadDetalle = useCallback(
    async (initForm = false) => {
      if (!empresaId) return;
      setIsLoading(true);
      setLoadError("");
      try {
        const data = await getEmpresaDetalle(empresaId);
        setDetalle(data);
        if (initForm) {
          setPlan(data.plan ?? "basico");
          setVencimiento(
            data.licencia_vencimiento
              ? new Date(data.licencia_vencimiento).toISOString().slice(0, 10)
              : ""
          );
        }
      } catch (err) {
        setLoadError("No se pudo cargar la empresa. Reintentá más tarde.");
      } finally {
        setIsLoading(false);
      }
    },
    [empresaId]
  );

  useEffect(() => {
    if (open && empresaId) {
      loadDetalle(true);
    }
  }, [open, empresaId, loadDetalle]);

  if (!open || !empresa) return null;

  const formatFecha = (fecha) => (fecha ? new Date(fecha).toLocaleDateString("es-AR") : "—");

  const handleSaveLicencia = async (e) => {
    e.preventDefault();
    setApiError("");
    setIsUpdating(true);
    try {
      const licencia_vencimiento = vencimiento || null;
      const actualizada = await actualizarEmpresa(empresaId, { plan, licencia_vencimiento });
      setDetalle((prev) => ({
        ...prev,
        plan: actualizada.plan,
        licencia_vencimiento: actualizada.licencia_vencimiento,
        estado: actualizada.estado,
      }));
      onEmpresaUpdated?.(actualizada);
    } catch (err) {
      setApiError(
        err?.response?.data?.message || "No se pudo actualizar la licencia. Intentá nuevamente."
      );
    } finally {
      setIsUpdating(false);
    }
  };

  const closeUsuarioModal = () => setUsuarioModal({ open: false, usuario: null });

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      title={
        <>
          Empresa: {empresa.nombre}
          <EstadoEmpresaBadge estado={empresa.estado} />
          <PlanBadge plan={empresa.plan} />
        </>
      }
    >
      {isLoading || !detalle ? (
        <p className="text-sm text-muted">Cargando empresa…</p>
      ) : loadError ? (
        <p className="text-sm text-danger">{loadError}</p>
      ) : (
        <div className="space-y-6">
          <section>
            <h3 className="mb-3 font-display text-lg font-semibold uppercase tracking-wide text-ink">
              Información
            </h3>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              <Card className="p-3">
                <p className="text-xs text-muted">Estado</p>
                <p className="mt-1">
                  <EstadoEmpresaBadge estado={detalle.estado} />
                </p>
              </Card>
              <Card className="p-3">
                <p className="text-xs text-muted">Plan</p>
                <p className="mt-1">
                  <PlanBadge plan={detalle.plan} />
                </p>
              </Card>
              <Card className="p-3">
                <p className="text-xs text-muted">Fecha de alta</p>
                <p className="mt-1 font-mono text-sm text-ink">{formatFecha(detalle.fecha_alta)}</p>
              </Card>
              <Card className="p-3">
                <p className="text-xs text-muted">Vencimiento de licencia</p>
                <p className="mt-1 font-mono text-sm text-ink">
                  {formatFecha(detalle.licencia_vencimiento)}
                </p>
              </Card>
            </div>
          </section>

          <section>
            <h3 className="mb-3 font-display text-lg font-semibold uppercase tracking-wide text-ink">
              Actividad
            </h3>
            <div className="grid grid-cols-3 gap-4">
              <Card className="p-4">
                <p className="text-sm text-muted">Sucesos</p>
                <p className="mt-2 font-display text-3xl font-bold text-ink">
                  {detalle.counts?.sucesos ?? 0}
                </p>
              </Card>
              <Card className="p-4">
                <p className="text-sm text-muted">Solicitudes</p>
                <p className="mt-2 font-display text-3xl font-bold text-ink">
                  {detalle.counts?.solicitudes ?? 0}
                </p>
              </Card>
              <Card className="p-4">
                <p className="text-sm text-muted">Proyectos</p>
                <p className="mt-2 font-display text-3xl font-bold text-ink">
                  {detalle.counts?.proyectos ?? 0}
                </p>
              </Card>
            </div>
          </section>

          <section>
            <h3 className="mb-3 font-display text-lg font-semibold uppercase tracking-wide text-ink">
              Licencia
            </h3>
            <form onSubmit={handleSaveLicencia} className="rounded-lg border border-line bg-surface p-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">Plan</label>
                  <Select value={plan} onChange={(e) => setPlan(e.target.value)}>
                    {PLANES.map((p) => (
                      <option key={p} value={p} className="capitalize">
                        {p}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">
                    Vencimiento de licencia
                  </label>
                  <Input
                    type="date"
                    value={vencimiento}
                    onChange={(e) => setVencimiento(e.target.value)}
                  />
                </div>
              </div>
              {apiError && <p className="mt-3 text-sm text-danger">{apiError}</p>}
              <div className="mt-4 flex justify-end">
                <Button type="submit" variant="violet" disabled={isUpdating}>
                  {isUpdating ? "Guardando…" : "Guardar licencia"}
                </Button>
              </div>
            </form>
          </section>

          <section>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold uppercase tracking-wide text-ink">
                Usuarios
              </h3>
              <Button size="sm" variant="violet" onClick={() => setUsuarioModal({ open: true, usuario: null })}>
                + Nuevo usuario
              </Button>
            </div>
            <div className="overflow-hidden rounded-lg border border-line bg-surface">
              {detalle.usuarios.length === 0 ? (
                <p className="p-4 text-sm text-muted">
                  No hay usuarios en esta empresa todavía.
                </p>
              ) : (
                <Table>
                  <THead>
                    <Tr>
                      <Th>Nombre</Th>
                      <Th>Email</Th>
                      <Th>Rol</Th>
                      <Th>Acciones</Th>
                    </Tr>
                  </THead>
                  <tbody>
                    {detalle.usuarios.map((u) => (
                      <Tr key={u.id} className="hover:bg-surface-alt">
                        <Td className="text-ink">{u.nombre}</Td>
                        <Td className="font-mono text-muted">{u.email}</Td>
                        <Td>
                          <RolUsuarioBadge rol={u.rol} />
                        </Td>
                        <Td>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => setUsuarioModal({ open: true, usuario: u })}
                          >
                            Editar
                          </Button>
                        </Td>
                      </Tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </div>
          </section>
        </div>
      )}

      <AdminUsuarioFormModal
        key={usuarioModal.usuario?.id ?? "nuevo"}
        open={usuarioModal.open}
        onClose={closeUsuarioModal}
        onSaved={loadDetalle}
        usuario={usuarioModal.usuario}
        empresaId={empresa.id}
      />
    </Modal>
  );
}