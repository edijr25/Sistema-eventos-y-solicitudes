import { useEffect, useState, useCallback } from "react";
import { getEmpresasAdmin } from "../../api/admin.api";
import { EstadoEmpresaBadge, PlanBadge } from "./AdminBadges";
import AdminEmpresaFormModal from "./AdminEmpresaFormModal";
import AdminEmpresaDetalleModal from "./AdminEmpresaDetalleModal";
import LicenciasTabla from "./LicenciasTabla";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import { Table, THead, Th, Td, Tr } from "../../components/ui/Table";

const TABS = [
  { key: "empresas", label: "Empresas" },
  { key: "licencias", label: "Licencias" },
];

export default function AdminEmpresas() {
  const [tab, setTab] = useState("empresas");
  const [empresas, setEmpresas] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmpresa, setEditingEmpresa] = useState(null);
  const [detalleEmpresa, setDetalleEmpresa] = useState(null);

  const loadEmpresas = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const data = await getEmpresasAdmin();
      setEmpresas(data);
    } catch (err) {
      setError("No se pudieron cargar las empresas. Reintentá más tarde.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEmpresas();
  }, [loadEmpresas]);

  const openCreate = () => {
    setEditingEmpresa(null);
    setIsModalOpen(true);
  };

  const openEdit = (empresa) => {
    setEditingEmpresa(empresa);
    setIsModalOpen(true);
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between border-l-4 border-violet pl-4">
        <div>
          <h1 className="font-display text-2xl font-semibold uppercase tracking-wide text-ink">
            Empresas y licencias
          </h1>
          <p className="text-sm text-muted">
            Administración de empresas, planes y vencimientos de licencias
          </p>
        </div>
        {tab === "empresas" && (
          <Button variant="violet" onClick={openCreate}>+ Nueva empresa</Button>
        )}
      </div>

      <div className="mb-4 flex gap-1 rounded-lg border border-line bg-surface p-1">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
              tab === t.key
                ? "bg-violet text-violet-ink"
                : "text-ink hover:bg-surface-alt"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "licencias" ? (
        <LicenciasTabla />
      ) : (
        <Card className="overflow-hidden">
          {isLoading ? (
            <p className="p-6 text-sm text-muted">Cargando empresas…</p>
          ) : error ? (
            <p className="p-6 text-sm text-danger">{error}</p>
          ) : empresas.length === 0 ? (
            <p className="p-6 text-sm text-muted">
              Todavía no hay empresas cargadas. Creá la primera con el botón de arriba.
            </p>
          ) : (
            <Table>
              <THead>
                <Tr>
                  <Th>Nombre</Th>
                  <Th>Estado</Th>
                  <Th>Plan</Th>
                  <Th>Vencimiento de licencia</Th>
                  <Th>Fecha alta</Th>
                  <Th>Acciones</Th>
                </Tr>
              </THead>
              <tbody>
                {empresas.map((e) => (
                  <Tr
                    key={e.id}
                    onClick={() => setDetalleEmpresa(e)}
                    className="cursor-pointer transition-colors hover:bg-surface-alt"
                  >
                    <Td className="text-ink">{e.nombre}</Td>
                    <Td>
                      <EstadoEmpresaBadge estado={e.estado} />
                    </Td>
                    <Td>
                      <PlanBadge plan={e.plan} />
                    </Td>
                    <Td className="font-mono text-xs text-muted">
                      {e.licencia_vencimiento
                        ? new Date(e.licencia_vencimiento).toLocaleDateString("es-AR")
                        : "—"}
                    </Td>
                    <Td className="font-mono text-xs text-muted">
                      {e.fecha_alta
                        ? new Date(e.fecha_alta).toLocaleDateString("es-AR")
                        : "—"}
                    </Td>
                    <Td>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={(ev) => {
                          ev.stopPropagation();
                          openEdit(e);
                        }}
                      >
                        Editar
                      </Button>
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card>
      )}

      <AdminEmpresaFormModal
        key={editingEmpresa?.id ?? "nueva"}
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSaved={loadEmpresas}
        empresa={editingEmpresa}
      />

      <AdminEmpresaDetalleModal
        empresa={detalleEmpresa}
        open={!!detalleEmpresa}
        onClose={() => setDetalleEmpresa(null)}
        onEmpresaUpdated={(actualizada) => {
          setEmpresas((prev) => prev.map((e) => (e.id === actualizada.id ? actualizada : e)));
          setDetalleEmpresa(actualizada);
        }}
      />
    </div>
  );
}