import Modal from "../../components/ui/Modal";
import AdminFlujos from "../admin/AdminFlujos";

/**
 * Configuración de flujo de aprobación para el admin de empresa
 * (APF-1): reutiliza el editor AdminFlujos en modo "empresa fija",
 * que opera sobre /flujos-aprobacion sin selector de empresa.
 */
export default function FlujoConfigModal({ open, onClose, empresaId, onChanged }) {
  return (
    <Modal open={open} onClose={onClose} title="Configurar flujo de aprobación" size="lg">
      <AdminFlujos empresaIdFija={empresaId} onSaved={onChanged} />
    </Modal>
  );
}