import { useEffect, useState, useRef, useCallback } from "react";
import { getAdjuntos, subirAdjunto, descargarAdjunto } from "../../api/adjuntos.api";
import Button from "../../components/ui/Button";
import Icon from "../../components/ui/Icon";

const MIMES_PERMITIDOS = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "text/plain",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const TAMANO_MAX = 5 * 1024 * 1024; // 5 MB

const LABEL_MIME = {
  "application/pdf": "PDF",
  "image/png": "PNG",
  "image/jpeg": "JPG",
  "text/plain": "TXT",
  "application/msword": "DOC",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "DOCX",
};

/**
 * Adjuntos de una entidad (sucesos / solicitudes / proyectos).
 * Carga de archivos con FileReader (base64) + descarga client-side.
 * Se monta dentro de los modales de detalle.
 */
export default function AdjuntosSection({ entidadTipo, entidadId, readOnly = false }) {
  const [adjuntos, setAdjuntos] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const data = await getAdjuntos(entidadTipo, entidadId);
      setAdjuntos(data);
    } catch (err) {
      setError("No se pudieron cargar los adjuntos.");
    } finally {
      setIsLoading(false);
    }
  }, [entidadTipo, entidadId]);

  useEffect(() => {
    setAdjuntos([]);
    setError("");
    load();
  }, [entidadTipo, entidadId, load]);

  const formatTamanio = (bytes) => {
    if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");

    if (file.size > TAMANO_MAX) {
      setError(`El archivo supera el límite de 5 MB.`);
      return;
    }
    if (!MIMES_PERMITIDOS.includes(file.type)) {
      setError(`Tipo de archivo no permitido. Usá PDF, PNG, JPG, TXT o Word.`);
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = String(reader.result).split(",")[1];
      try {
        await subirAdjunto(entidadTipo, entidadId, {
          nombre: file.name,
          tipo: file.type,
          tamaño: file.size,
          base64,
        });
        await load();
      } catch (err) {
        setError(err?.response?.data?.message || "No se pudo subir el archivo.");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDescargar = async (adjunto) => {
    setError("");
    try {
      const data = await descargarAdjunto(adjunto.id);
      const binary = atob(data.base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const blob = new Blob([bytes], { type: data.tipo });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = data.nombre;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      setError("No se pudo descargar el archivo.");
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold uppercase tracking-wide text-muted">
          Adjuntos ({adjuntos.length})
        </h4>
        {!readOnly && (
          <>
            <input
              ref={fileRef}
              type="file"
              accept={MIMES_PERMITIDOS.join(",")}
              className="hidden"
              onChange={handleFile}
            />
            <Button size="sm" variant="info" onClick={() => fileRef.current?.click()}>
              <Icon name="upload" className="mr-1" size={14} /> Adjuntar
            </Button>
          </>
        )}
      </div>

      {error && <p className="text-sm text-danger">{error}</p>}

      {isLoading ? (
        <p className="text-sm text-muted">Cargando adjuntos…</p>
      ) : adjuntos.length === 0 ? (
        <p className="text-sm text-muted">Sin adjuntos.</p>
      ) : (
        <ul className="space-y-2">
          {adjuntos.map((a) => (
            <li
              key={a.id}
              className="flex items-center justify-between rounded-md border border-line bg-surface px-3 py-2"
            >
              <div className="flex min-w-0 items-center gap-2">
                <Icon name="file" size={16} className="shrink-0 text-muted" />
                <div className="min-w-0">
                  <p className="truncate text-sm text-ink">{a.nombre_archivo}</p>
                  <p className="text-xs text-muted">
                    {LABEL_MIME[a.mime] || a.mime} · {formatTamanio(a.tamano)}
                  </p>
                </div>
              </div>
              <Button size="sm" variant="ghost" onClick={() => handleDescargar(a)}>
                <Icon name="download" className="mr-1" size={14} /> Descargar
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}