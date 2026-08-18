import express from "express";
import cors from "cors";
import jwt from "jsonwebtoken";

const app = express();
const PORT = 4000;
const SECRET = "mock-secret";

app.use(cors());
// Slice 0.1: límite de body ampliado (default 100kb rompe adjuntos base64 de hasta 5MB)
app.use(express.json({ limit: "10mb" }));

const USERS = [
  { id: 1, nombre: "Ana Admin", email: "admin@empresa1.com", password: "password123", empresa_id: 1, rol: "admin" },
  { id: 2, nombre: "Carlos User", email: "user@empresa1.com", password: "password123", empresa_id: 1, rol: "usuario" },
  { id: 3, nombre: "Laura Admin", email: "admin@empresa2.com", password: "password123", empresa_id: 2, rol: "admin" },
  { id: 4, nombre: "Super Admin", email: "superadmin@ssa.com", password: "password123", empresa_id: null, rol: "superadmin" },
];

const _ahora = Date.now();
const _dia = 86400000;
// Slice 0.4: umbral "por vencer" (D2): 25% restante de la ventana de respuesta
const UMBRAL_POR_VENCER = 0.25;
const HORA_MS = 3600000;

let empresas = [
  { id: 1, nombre: "Empresa Uno S.A.", estado: "activa", plan: "pro", licencia_vencimiento: new Date(_ahora + 180 * _dia).toISOString(), fecha_alta: new Date(_ahora - 730 * _dia).toISOString() },
  { id: 2, nombre: "Empresa Dos S.A.", estado: "activa", plan: "basico", licencia_vencimiento: new Date(_ahora + 20 * _dia).toISOString(), fecha_alta: new Date(_ahora - 365 * _dia).toISOString() },
  { id: 3, nombre: "Empresa Tres SRL", estado: "inactiva", plan: "basico", licencia_vencimiento: new Date(_ahora - 60 * _dia).toISOString(), fecha_alta: new Date(_ahora - 180 * _dia).toISOString() },
];

let sucesos = [
  { id: 1, tipo: "Observación", nivel_gravedad: "leve", descripcion: "Cable suelto en zona de pasillo de planta baja", estado: "abierto", fecha: "2024-05-10T10:00:00.000Z", empresa_id: 1 },
  { id: 2, tipo: "Incidente", nivel_gravedad: "moderado", descripcion: "Derrame de aceite cerca de la prensa hidráulica", estado: "en_proceso", fecha: "2024-05-11T14:30:00.000Z", empresa_id: 1 },
  { id: 3, tipo: "Accidente", nivel_gravedad: "grave", descripcion: "Corte en mano al manipular chapa sin guantes", estado: "resuelto", fecha: "2024-05-12T09:15:00.000Z", resuelto_en: "2024-05-15T11:00:00.000Z", empresa_id: 1 },
  { id: 4, tipo: "Observación", nivel_gravedad: "leve", descripcion: "Señalética de salida de emergencia ilegible", estado: "abierto", fecha: "2024-05-13T16:45:00.000Z", empresa_id: 1 },
  { id: 5, tipo: "Incidente", nivel_gravedad: "moderado", descripcion: "Equipo de soldadura sin mantenimiento preventivo al día", estado: "abierto", fecha: "2024-05-14T11:20:00.000Z", empresa_id: 2 },
  { id: 6, tipo: "Observación", nivel_gravedad: "leve", descripcion: "Escalera portátil sin fijación en uso", estado: "en_proceso", fecha: "2024-05-15T08:50:00.000Z", empresa_id: 2 },
];

let solicitudes = [
  { id: 1, titulo: "Reparación de extintores vencidos", tipo: "Mantenimiento", descripcion: "Reemplazo de extintores con carga vencida en toda la planta", solicitante: "Carlos User", fecha: "2024-05-15T09:00:00.000Z", estado: "pendiente", prioridad: "alta", empresa_id: 1 },
  { id: 2, titulo: "Capacitación en uso de EPP", tipo: "Capacitación", descripcion: "Curso de uso correcto de elementos de protección personal", solicitante: "Ana Admin", fecha: "2024-05-14T15:30:00.000Z", estado: "pendiente", prioridad: "media", empresa_id: 1 },
  { id: 3, titulo: "Nueva iluminación en almacén", tipo: "Equipamiento", descripcion: "Instalación de luminarias LED en el sector de almacenamiento", solicitante: "Carlos User", fecha: "2024-05-13T11:20:00.000Z", estado: "pendiente", prioridad: "baja", empresa_id: 1 },
  { id: 4, titulo: "Permiso para trabajo en altura", tipo: "Permiso de trabajo", descripcion: "Permiso para tareas de mantenimiento en techo de nave principal", solicitante: "Ana Admin", fecha: "2024-05-12T08:45:00.000Z", estado: "aprobada", prioridad: "alta", empresa_id: 1, revisado_por: "Ana Admin", revisado_en: "2024-05-13T09:00:00.000Z", resuelto_en: "2024-05-13T09:00:00.000Z" },
  { id: 5, titulo: "Recarga de botiquín de primeros auxilios", tipo: "Mantenimiento", descripcion: "Reposición de insumos del botiquín de emergencias", solicitante: "Carlos User", fecha: "2024-05-11T10:10:00.000Z", estado: "rechazada", prioridad: "media", empresa_id: 1, revisado_por: "Ana Admin", revisado_en: "2024-05-12T10:00:00.000Z", resuelto_en: "2024-05-12T10:00:00.000Z" },
  { id: 6, titulo: "Capacitación en manejo de montacargas", tipo: "Capacitación", descripcion: "Curso de operación segura de montacargas para el turno noche", solicitante: "Laura Admin", fecha: "2024-05-15T13:00:00.000Z", estado: "pendiente", prioridad: "media", empresa_id: 2 },
  { id: 7, titulo: "Compra de guantes anticorte", tipo: "Equipamiento", descripcion: "Adquisición de guantes anticorte para el sector de chapa", solicitante: "Laura Admin", fecha: "2024-05-12T16:30:00.000Z", estado: "pendiente", prioridad: "alta", empresa_id: 2 },
  { id: 8, titulo: "Permiso para trabajos con soldadura", tipo: "Permiso de trabajo", descripcion: "Permiso para realizar soldaduras en el sector de mantenimiento", solicitante: "Laura Admin", fecha: "2024-05-10T09:40:00.000Z", estado: "aprobada", prioridad: "media", empresa_id: 2, revisado_por: "Laura Admin", revisado_en: "2024-05-11T09:00:00.000Z", resuelto_en: "2024-05-11T09:00:00.000Z" },
];

let comentarios = [
  { id: 1, suceso_id: 1, autor: "Ana Admin", contenido: "Solicité al sector de mantenimiento que revisen el cableado hoy mismo.", fecha: "2024-05-10T11:30:00.000Z", empresa_id: 1 },
  { id: 2, suceso_id: 1, autor: "Carlos User", contenido: "Quedó pendiente para mañana a primera hora, ya está anotado en el parte.", fecha: "2024-05-10T12:45:00.000Z", empresa_id: 1 },
  { id: 3, suceso_id: 2, autor: "Carlos User", contenido: "Se colocó material absorbente y se delimitará la zona mientras dure la limpieza.", fecha: "2024-05-11T15:10:00.000Z", empresa_id: 1 },
  { id: 4, suceso_id: 5, autor: "Laura Admin", contenido: "Se pidió presupuesto al proveedor para el mantenimiento preventivo.", fecha: "2024-05-14T12:00:00.000Z", empresa_id: 2 },
  { id: 5, suceso_id: 6, autor: "Laura Admin", contenido: "La escalera se retiró de servicio hasta que se asegure con una base fija.", fecha: "2024-05-15T09:30:00.000Z", empresa_id: 2 },
];

let comentariosSolicitudes = [
  { id: 1001, solicitud_id: 1, autor: "Carlos User", contenido: "Ya coordino con el proveedor de extintores para el reemplazo.", fecha: "2024-05-15T10:00:00.000Z", empresa_id: 1 },
  { id: 1002, solicitud_id: 1, autor: "Ana Admin", contenido: "Perfecto, avisame cuando tengas el presupuesto.", fecha: "2024-05-15T11:00:00.000Z", empresa_id: 1 },
  { id: 1003, solicitud_id: 2, autor: "Ana Admin", contenido: "Se está armando el temario del curso, queda para la próxima semana.", fecha: "2024-05-14T16:00:00.000Z", empresa_id: 1 },
  { id: 1004, solicitud_id: 6, autor: "Laura Admin", contenido: "Se consultó disponibilidad del instructor para el turno noche.", fecha: "2024-05-15T14:00:00.000Z", empresa_id: 2 },
];

let proyectos = [
  { id: 1, titulo: "Instalación de barandas en escalera de acceso", descripcion: "Colocación de barandas metálicas de seguridad en la escalera principal de acceso a planta", estado: "pendiente", responsable: "Carlos User", fecha: "2024-05-15T09:00:00.000Z", fecha_limite: "2024-06-30T00:00:00.000Z", empresa_id: 1 },
  { id: 2, titulo: "Campaña de concientización sobre uso de EPP", descripcion: "Jornadas de concientización y capacitación sobre el uso correcto de elementos de protección personal", estado: "en_progreso", responsable: "Ana Admin", fecha: "2024-05-10T10:30:00.000Z", fecha_limite: null, empresa_id: 1 },
  { id: 3, titulo: "Mantenimiento integral de extintores", descripcion: "Revisión, recarga y reemplazo de extintores en todas las áreas de la planta", estado: "completado", responsable: "Carlos User", fecha: "2024-04-20T08:00:00.000Z", fecha_limite: "2024-05-10T00:00:00.000Z", resuelto_en: "2024-05-09T17:00:00.000Z", empresa_id: 1 },
  { id: 4, titulo: "Renovación de señalética de seguridad", descripcion: "Reemplazo de cartelería de seguridad obsoleta en el sector de almacenamiento", estado: "en_progreso", responsable: "Laura Admin", fecha: "2024-05-14T12:00:00.000Z", fecha_limite: null, empresa_id: 2 },
  { id: 5, titulo: "Auditoría de riesgos en sector de almacenamiento", descripcion: "Relevamiento integral de riesgos y confección del plan de acción correspondiente", estado: "pendiente", responsable: "Laura Admin", fecha: "2024-05-15T14:00:00.000Z", fecha_limite: "2024-07-15T00:00:00.000Z", empresa_id: 2 },
];

let comentariosProyectos = [
  { id: 4001, proyecto_id: 1, autor: "Carlos User", contenido: "Ya se cotizó el material para las barandas, queda pendiente la aprobación del presupuesto.", fecha: "2024-05-15T10:00:00.000Z", empresa_id: 1 },
  { id: 4002, proyecto_id: 2, autor: "Ana Admin", contenido: "Se completaron las jornadas del turno mañana, queda el turno noche la próxima semana.", fecha: "2024-05-14T16:00:00.000Z", empresa_id: 1 },
];

// ---- Slices 1..6: arrays nuevos ----
// slaConfigs:  {id, empresa_id, entidad_tipo, horas_respuesta, horas_resolucion}
let slaConfigs = [];
// notificaciones: {id, empresa_id, usuario_id?, tipo, titulo, detalle, leida, fecha, entidad_tipo, entidad_id, evento}
let notificaciones = [];
// adjuntos: {id, entidad_tipo, entidad_id, nombre_archivo, mime, tamano, subido_por, subido_en, empresa_id, data_base64}
let adjuntos = [];
// auditoria: {id, empresa_id, entidad_tipo, entidad_id, accion, detalle, actor_id, actor_nombre, fecha}
let auditoria = [];
// flujosAprobacion (pasos): {id, empresa_id, entidad, nombre, orden, rol_requerido, estado_destino, aprobador_id}
let flujosAprobacion = [];
// aprobaciones: {id, solicitud_id, empresa_id, paso_orden, aprobador, accion, fecha, comentario}
let aprobaciones = [];

let nextId = 100;
let nextComentarioId = 1000;
let nextSolicitudId = 200;
let nextProyectoId = 300;
let nextComentarioProyectoId = 5000;
let nextEmpresaId = 100;
let nextUserId = 100;
let nextSlaConfigId = 6000;
let nextNotificacionId = 7000;
let nextAdjuntoId = 8000;
let nextAuditoriaId = 9000;
let nextFlujoId = 10000;
let nextAprobacionId = 11000;

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: "Token requerido" });
  }

  try {
    const decoded = jwt.verify(token, SECRET);
    req.empresaId = decoded.empresa_id;
    req.userId = decoded.sub;
    req.userRol = decoded.rol;
    next();
  } catch {
    return res.status(401).json({ message: "Token inválido o expirado" });
  }
}

function requireAdmin(req, res, next) {
  if (req.userRol !== "superadmin") {
    return res.status(403).json({ message: "Solo el superadmin puede acceder a esta sección" });
  }
  next();
}

// Slice 0.2: middleware de admin de empresa (D4)
function requireEmpresaAdmin(req, res, next) {
  if (req.userRol === "superadmin") return next();
  if (req.userRol === "admin" && req.empresaId != null) return next();
  return res.status(403).json({ message: "Solo el administrador de la empresa puede acceder" });
}

// Slice 0.3: bitácora quién-qué-cuándo (AUD-1)
function logAuditoria(req, { accion, entidad, entidad_id, detalle }) {
  const user = USERS.find((u) => u.id === req.userId);
  auditoria.push({
    id: nextAuditoriaId++,
    empresa_id: req.empresaId ?? null,
    entidad_tipo: entidad,
    entidad_id: entidad_id ?? null,
    accion,
    detalle: detalle || "",
    actor_id: req.userId ?? null,
    actor_nombre: user ? user.nombre : "Desconocido",
    fecha: new Date().toISOString(),
  });
}

// ---- Helpers SLA (Slice 2) ----
const ENTIDADES_RESUELTAS = {
  sucesos: ["resuelto", "cerrado"],
  solicitudes: ["aprobada", "rechazada"],
  proyectos: ["completado", "cancelado"],
};

function entidadResuelta(entidadTipo, estado) {
  return (ENTIDADES_RESUELTAS[entidadTipo] || []).includes(estado);
}

// SLA-2: deriva sla_vencimiento_respuesta/resolucion + sla_estado (D1/D2).
// Sin config o sin fecha -> null (sin campos SLA).
function calcularSla(entidadTipo, entity) {
  const config = slaConfigs.find(
    (c) => c.empresa_id === entity.empresa_id && c.entidad_tipo === entidadTipo
  );
  if (!config || !entity.fecha) return null;

  const fechaMs = new Date(entity.fecha).getTime();
  const vencResp = fechaMs + config.horas_respuesta * HORA_MS;
  const vencRes = fechaMs + config.horas_resolucion * HORA_MS;

  let sla_estado;
  if (entidadResuelta(entidadTipo, entity.estado)) {
    // Resuelto: vencido si la resolución superó el plazo de resolución.
    const resueltoMs = entity.resuelto_en ? new Date(entity.resuelto_en).getTime() : fechaMs;
    sla_estado = resueltoMs > vencRes ? "vencido" : "en_plazo";
  } else {
    // Abierto: vencido si pasó el plazo de respuesta; por_vencer si queda <=25%.
    const ahora = Date.now();
    if (ahora > vencResp) {
      sla_estado = "vencido";
    } else if (vencResp - ahora <= UMBRAL_POR_VENCER * config.horas_respuesta * HORA_MS) {
      sla_estado = "por_vencer";
    } else {
      sla_estado = "en_plazo";
    }
  }

  return {
    sla_vencimiento_respuesta: new Date(vencResp).toISOString(),
    sla_vencimiento_resolucion: new Date(vencRes).toISOString(),
    sla_estado,
  };
}

// ---- Helpers notificaciones (Slice 3) ----
function crearNotificacion(empresaId, { tipo, titulo, detalle, entidad_tipo, entidad_id, evento, usuario_id = null }) {
  notificaciones.push({
    id: nextNotificacionId++,
    empresa_id: empresaId,
    usuario_id,
    tipo,
    titulo,
    detalle,
    leida: false,
    fecha: new Date().toISOString(),
    entidad_tipo,
    entidad_id,
    evento,
  });
}

// D1: generación lazy de vencimientos al observar (GET /api/notificaciones),
// con dedup por {entidad_tipo, entidad_id, evento:"sla_vencido"}.
function emitirVencimientosSla(empresaId) {
  if (empresaId == null) return;
  const configs = slaConfigs.filter((c) => c.empresa_id === empresaId);
  if (configs.length === 0) return;

  configs.forEach((config) => {
    const tipo = config.entidad_tipo;
    const lista = tipo === "sucesos" ? sucesos : tipo === "solicitudes" ? solicitudes : proyectos;
    lista.forEach((entidad) => {
      if (entidad.empresa_id !== empresaId) return;
      const sla = calcularSla(tipo, entidad);
      if (!sla || sla.sla_estado !== "vencido") return;
      const yaExiste = notificaciones.some(
        (n) =>
          n.empresa_id === empresaId &&
          n.entidad_tipo === tipo &&
          n.entidad_id === entidad.id &&
          n.evento === "sla_vencido"
      );
      if (yaExiste) return;
      const titulo =
        tipo === "sucesos" ? entidad.descripcion : entidad.titulo;
      crearNotificacion(empresaId, {
        tipo: "sla",
        titulo: "SLA vencido",
        detalle: `${tipo} #${entidad.id}: ${titulo}`,
        entidad_tipo: tipo,
        entidad_id: entidad.id,
        evento: "sla_vencido",
      });
    });
  });
}

// ---- Helpers adjuntos (Slice 4) ----
const MIMES_PERMITIDOS = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "text/plain",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
const TAMANO_MAX_ADJUNTO = 5 * 1024 * 1024; // 5MB

function obtenerEntidad(entidadTipo, id) {
  const lista =
    entidadTipo === "sucesos" ? sucesos
    : entidadTipo === "solicitudes" ? solicitudes
    : entidadTipo === "proyectos" ? proyectos
    : null;
  if (!lista) return null;
  return lista.find((e) => e.id === Number(id));
}

function handlePostAdjunto(req, res, entidadTipo) {
  const entidad = obtenerEntidad(entidadTipo, req.params.id);
  if (!entidad || entidad.empresa_id !== req.empresaId) {
    return res.status(404).json({ message: "Entidad no encontrada" });
  }

  const { nombre, tipo, base64, tamaño } = req.body || {};

  if (typeof nombre !== "string" || !nombre.trim()) {
    return res.status(400).json({ message: "El nombre del archivo es obligatorio" });
  }
  if (typeof tipo !== "string" || !tipo.trim()) {
    return res.status(400).json({ message: "El tipo MIME es obligatorio" });
  }
  if (typeof base64 !== "string" || !base64.trim()) {
    return res.status(400).json({ message: "El contenido base64 es obligatorio" });
  }
  if (!MIMES_PERMITIDOS.includes(tipo)) {
    return res.status(400).json({ message: `Tipo MIME no permitido: ${tipo}` });
  }

  let buffer;
  try {
    buffer = Buffer.from(base64, "base64");
  } catch {
    return res.status(400).json({ message: "El contenido base64 es inválido" });
  }
  if (buffer.length === 0) {
    return res.status(400).json({ message: "El archivo está vacío" });
  }
  if (buffer.length > TAMANO_MAX_ADJUNTO) {
    return res.status(400).json({ message: "El archivo supera el límite de 5MB" });
  }
  if (tamaño !== undefined && tamaño !== null && tamaño !== "" && Number(tamaño) !== buffer.length) {
    return res.status(400).json({ message: "El tamaño indicado no coincide con el contenido" });
  }

  const user = USERS.find((u) => u.id === req.userId);
  const nuevo = {
    id: nextAdjuntoId++,
    entidad_tipo: entidadTipo,
    entidad_id: entidad.id,
    nombre_archivo: nombre.trim(),
    mime: tipo,
    tamano: buffer.length,
    subido_por: user ? user.nombre : "Usuario",
    subido_en: new Date().toISOString(),
    empresa_id: req.empresaId,
    data_base64: base64,
  };
  adjuntos.push(nuevo);
  logAuditoria(req, {
    accion: "adjunto",
    entidad: entidadTipo,
    entidad_id: entidad.id,
    detalle: `adjuntó ${nuevo.nombre_archivo} (${nuevo.tamano} bytes)`,
  });
  return res.status(201).json({
    id: nuevo.id,
    entidad_tipo: nuevo.entidad_tipo,
    entidad_id: nuevo.entidad_id,
    nombre_archivo: nuevo.nombre_archivo,
    mime: nuevo.mime,
    tamano: nuevo.tamano,
    subido_por: nuevo.subido_por,
    subido_en: nuevo.subido_en,
  });
}

function handleGetAdjuntos(req, res, entidadTipo) {
  const entidad = obtenerEntidad(entidadTipo, req.params.id);
  if (!entidad || entidad.empresa_id !== req.empresaId) {
    return res.status(404).json({ message: "Entidad no encontrada" });
  }
  const result = adjuntos
    .filter(
      (a) =>
        a.entidad_tipo === entidadTipo &&
        a.entidad_id === entidad.id &&
        a.empresa_id === req.empresaId
    )
    .map(({ data_base64: _db, ...meta }) => meta)
    .sort((a, b) => new Date(a.subido_en) - new Date(b.subido_en));
  return res.json(result);
}

// ---- Helpers flujos de aprobación (Slice 6) ----
const ROLES_FLUJO = ["admin", "usuario", "superadmin"];
const ESTADOS_TERMINALES = ["aprobada", "rechazada"];

// APF-1: valida pasos al guardar (orden único, roles/destinos no vacíos, último terminal)
function validarPasosFlujo(pasos) {
  if (!Array.isArray(pasos)) return "pasos debe ser un arreglo";
  const ordenes = new Set();
  for (let i = 0; i < pasos.length; i++) {
    const p = pasos[i];
    if (!p || p.orden === undefined || p.orden === null || p.orden === "") {
      return "cada paso debe tener un orden";
    }
    if (ordenes.has(p.orden)) return `orden duplicado: ${p.orden}`;
    ordenes.add(p.orden);
    if (typeof p.rol_requerido !== "string" || !ROLES_FLUJO.includes(p.rol_requerido)) {
      return `rol_requerido inválido en el paso ${p.orden} (debe ser admin, usuario o superadmin)`;
    }
    if (typeof p.estado_destino !== "string" || !p.estado_destino.trim()) {
      return `estado_destino vacío en el paso ${p.orden}`;
    }
    if (
      p.aprobador_id !== undefined &&
      p.aprobador_id !== null &&
      p.aprobador_id !== "" &&
      isNaN(Number(p.aprobador_id))
    ) {
      return `aprobador_id inválido en el paso ${p.orden}`;
    }
  }
  if (pasos.length > 0) {
    const ultimo = [...pasos].sort((a, b) => Number(a.orden) - Number(b.orden))[pasos.length - 1];
    if (!ESTADOS_TERMINALES.includes(ultimo.estado_destino)) {
      return "el último paso debe ser terminal (aprobada o rechazada)";
    }
  }
  return null;
}

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body || {};
  const user = USERS.find((u) => u.email === email && u.password === password);

  if (!user) {
    return res.status(401).json({ message: "Credenciales inválidas" });
  }

  const token = jwt.sign(
    { sub: user.id, email: user.email, empresa_id: user.empresa_id, rol: user.rol },
    SECRET,
    { expiresIn: "1h" }
  );

  const { password: _pw, ...safeUser } = user;
  return res.json({ token, user: safeUser });
});

app.get("/api/auth/me", authMiddleware, (req, res) => {
  const user = USERS.find((u) => u.id === req.userId);
  if (!user) {
    return res.status(404).json({ message: "Usuario no encontrado" });
  }
  const { password: _pw, ...safeUser } = user;
  return res.json(safeUser);
});

// ================= SUCESOS =================

app.get("/api/sucesos", authMiddleware, (req, res) => {
  let result = sucesos.filter((s) => s.empresa_id === req.empresaId);

  const { tipo, nivel_gravedad, estado } = req.query;
  if (tipo) result = result.filter((s) => s.tipo === tipo);
  if (nivel_gravedad) result = result.filter((s) => s.nivel_gravedad === nivel_gravedad);
  if (estado) result = result.filter((s) => s.estado === estado);

  // SLA-2: campos SLA derivados en lectura (nunca persistidos)
  result = result.map((s) => ({ ...s, ...(calcularSla("sucesos", s) || {}) }));
  return res.json(result);
});

// Nuevo: detalle individual (requerido por SLA-2 y el api del frontend)
app.get("/api/sucesos/:id", authMiddleware, (req, res) => {
  const suceso = sucesos.find(
    (s) => s.id === Number(req.params.id) && s.empresa_id === req.empresaId
  );
  if (!suceso) {
    return res.status(404).json({ message: "Suceso no encontrado" });
  }
  return res.json({ ...suceso, ...(calcularSla("sucesos", suceso) || {}) });
});

app.post("/api/sucesos", authMiddleware, (req, res) => {
  const { tipo, nivel_gravedad, descripcion, area, fecha } = req.body || {};

  if (!tipo || !nivel_gravedad || !descripcion) {
    return res.status(400).json({ message: "tipo, nivel_gravedad y descripcion son obligatorios" });
  }

  const nuevo = {
    id: nextId++,
    tipo,
    nivel_gravedad,
    descripcion,
    area: area || null,
    estado: "abierto",
    fecha: fecha || new Date().toISOString(),
    empresa_id: req.empresaId,
  };

  sucesos.push(nuevo);
  logAuditoria(req, {
    accion: "crear",
    entidad: "sucesos",
    entidad_id: nuevo.id,
    detalle: `${nuevo.tipo} (${nuevo.nivel_gravedad}) - ${nuevo.descripcion}`,
  });
  return res.status(201).json(nuevo);
});

app.patch("/api/sucesos/:id", authMiddleware, (req, res) => {
  const { estado } = req.body || {};

  if (!["abierto", "en_proceso", "resuelto", "cerrado"].includes(estado)) {
    return res.status(400).json({ message: "estado debe ser 'abierto', 'en_proceso', 'resuelto' o 'cerrado'" });
  }

  if (estado === "cerrado" && req.userRol !== "admin") {
    return res.status(403).json({ message: "Solo los administradores pueden cerrar sucesos" });
  }

  const suceso = sucesos.find(
    (s) => s.id === Number(req.params.id) && s.empresa_id === req.empresaId
  );

  if (!suceso) {
    return res.status(404).json({ message: "Suceso no encontrado" });
  }

  const estadoPrevio = suceso.estado;
  suceso.estado = estado;

  // SLA-2: backfill de resuelto_en en la transición a resuelto
  if (estado === "resuelto" && !suceso.resuelto_en) {
    suceso.resuelto_en = new Date().toISOString();
  }

  if (estado === "cerrado") {
    const user = USERS.find((u) => u.id === req.userId);
    suceso.cerrado_por = user ? user.nombre : null;
    suceso.cerrado_en = new Date().toISOString();
  }

  logAuditoria(req, {
    accion: "estado",
    entidad: "sucesos",
    entidad_id: suceso.id,
    detalle: `estado: ${estadoPrevio} -> ${estado}`,
  });
  if (estadoPrevio !== estado) {
    crearNotificacion(req.empresaId, {
      tipo: "estado",
      titulo: "Suceso actualizado",
      detalle: `Suceso #${suceso.id} cambió a ${estado}`,
      entidad_tipo: "sucesos",
      entidad_id: suceso.id,
      evento: "estado",
    });
  }
  return res.json(suceso);
});

app.get("/api/sucesos/:id/comentarios", authMiddleware, (req, res) => {
  const suceso = sucesos.find(
    (s) => s.id === Number(req.params.id) && s.empresa_id === req.empresaId
  );

  if (!suceso) {
    return res.status(404).json({ message: "Suceso no encontrado" });
  }

  const result = comentarios
    .filter((c) => c.suceso_id === suceso.id && c.empresa_id === req.empresaId)
    .sort((a, b) => new Date(a.fecha) - new Date(b.fecha));

  return res.json(result);
});

app.post("/api/sucesos/:id/comentarios", authMiddleware, (req, res) => {
  const suceso = sucesos.find(
    (s) => s.id === Number(req.params.id) && s.empresa_id === req.empresaId
  );

  if (!suceso) {
    return res.status(404).json({ message: "Suceso no encontrado" });
  }

  const { contenido } = req.body || {};

  if (typeof contenido !== "string" || !contenido.trim()) {
    return res.status(400).json({ message: "El comentario no puede estar vacío" });
  }

  const user = USERS.find((u) => u.id === req.userId);

  const nuevo = {
    id: nextComentarioId++,
    suceso_id: suceso.id,
    autor: user ? user.nombre : "Usuario",
    contenido: contenido.trim(),
    fecha: new Date().toISOString(),
    empresa_id: req.empresaId,
  };

  comentarios.push(nuevo);
  logAuditoria(req, {
    accion: "comentario",
    entidad: "sucesos",
    entidad_id: suceso.id,
    detalle: nuevo.contenido,
  });
  return res.status(201).json(nuevo);
});

// ================= SOLICITUDES =================

app.get("/api/solicitudes", authMiddleware, (req, res) => {
  const result = solicitudes
    .filter((s) => s.empresa_id === req.empresaId)
    .map((s) => ({ ...s, ...(calcularSla("solicitudes", s) || {}) }));
  return res.json(result);
});

app.post("/api/solicitudes", authMiddleware, (req, res) => {
  const { titulo, tipo, descripcion, prioridad } = req.body || {};

  if (typeof titulo !== "string" || !titulo.trim()) {
    return res.status(400).json({ message: "El título es obligatorio" });
  }
  if (typeof tipo !== "string" || !tipo.trim()) {
    return res.status(400).json({ message: "El tipo es obligatorio" });
  }
  if (typeof descripcion !== "string" || !descripcion.trim()) {
    return res.status(400).json({ message: "La descripción es obligatoria" });
  }
  if (!["baja", "media", "alta"].includes(prioridad)) {
    return res.status(400).json({ message: "prioridad debe ser 'baja', 'media' o 'alta'" });
  }

  // solicitante y empresa_id SIEMPRE vienen del JWT, nunca del body.
  const user = USERS.find((u) => u.id === req.userId);

  const nueva = {
    id: nextSolicitudId++,
    titulo: titulo.trim(),
    tipo: tipo.trim(),
    descripcion: descripcion.trim(),
    solicitante: user ? user.nombre : "Usuario",
    fecha: new Date().toISOString(),
    estado: "pendiente",
    prioridad,
    empresa_id: req.empresaId,
  };

  solicitudes.push(nueva);
  logAuditoria(req, {
    accion: "crear",
    entidad: "solicitudes",
    entidad_id: nueva.id,
    detalle: `${nueva.tipo} - ${nueva.titulo}`,
  });
  return res.status(201).json(nueva);
});

// Slice 6.3: PATCH flujo-aware (APF-2/APF-3)
app.patch("/api/solicitudes/:id", authMiddleware, (req, res) => {
  const { estado, comentario } = req.body || {};

  const solicitud = solicitudes.find(
    (s) => s.id === Number(req.params.id) && s.empresa_id === req.empresaId
  );

  if (!solicitud) {
    return res.status(404).json({ message: "Solicitud no encontrada" });
  }

  const user = USERS.find((u) => u.id === req.userId);
  const pasos = flujosAprobacion
    .filter((f) => f.empresa_id === req.empresaId && f.entidad === "solicitud")
    .sort((a, b) => a.orden - b.orden);

  // APF-3: sin flujo (o flujo vacío) -> default simple
  if (pasos.length === 0) {
    if (!["aprobada", "rechazada"].includes(estado)) {
      return res.status(400).json({ message: "estado debe ser 'aprobada' o 'rechazada'" });
    }

    const estadoPrevio = solicitud.estado;
    solicitud.estado = estado;
    solicitud.revisado_por = user ? user.nombre : null;
    solicitud.revisado_en = new Date().toISOString();
    if (estado === "aprobada" && !solicitud.resuelto_en) {
      solicitud.resuelto_en = solicitud.revisado_en;
    }

    logAuditoria(req, {
      accion: estado === "aprobada" ? "aprobar" : "rechazar",
      entidad: "solicitudes",
      entidad_id: solicitud.id,
      detalle: `${estadoPrevio} -> ${estado}`,
    });
    crearNotificacion(req.empresaId, {
      tipo: "aprobacion",
      titulo: estado === "aprobada" ? "Solicitud aprobada" : "Solicitud rechazada",
      detalle: solicitud.titulo,
      entidad_tipo: "solicitudes",
      entidad_id: solicitud.id,
      evento: "aprobacion",
    });
    return res.json(solicitud);
  }

  // APF-2: flujo configurado -> validar paso_actual / orden / rol / aprobador
  const pasoActual = solicitud.paso_actual || 1;
  const paso = pasos.find((p) => p.orden === pasoActual);

  if (!paso) {
    return res.status(400).json({ message: "El flujo no tiene un paso válido para continuar" });
  }
  if (estado !== paso.estado_destino) {
    return res.status(400).json({
      message: `Fuera de orden: el paso ${pasoActual} espera el estado '${paso.estado_destino}'`,
    });
  }
  if (user?.rol !== paso.rol_requerido) {
    return res.status(403).json({
      message: `Se requiere rol '${paso.rol_requerido}' para ejecutar este paso`,
    });
  }
  if (paso.aprobador_id && user?.id !== paso.aprobador_id) {
    return res.status(403).json({ message: "Solo el aprobador asignado puede ejecutar este paso" });
  }

  const historial = solicitud.historial_aprobaciones || [];
  const entrada = {
    paso_orden: paso.orden,
    estado_destino: paso.estado_destino,
    aprobador: user ? user.nombre : "Usuario",
    rol: user?.rol,
    accion: "aprobar",
    fecha: new Date().toISOString(),
    comentario: comentario || undefined,
  };
  historial.push(entrada);
  aprobaciones.push({
    id: nextAprobacionId++,
    solicitud_id: solicitud.id,
    empresa_id: req.empresaId,
    paso_orden: paso.orden,
    aprobador: entrada.aprobador,
    accion: "aprobar",
    fecha: entrada.fecha,
    comentario: entrada.comentario,
  });
  solicitud.historial_aprobaciones = historial;

  if (paso.estado_destino === "rechazada" || paso.estado_destino === "aprobada") {
    // Paso terminal
    solicitud.estado = paso.estado_destino;
    solicitud.revisado_por = entrada.aprobador;
    solicitud.revisado_en = entrada.fecha;
    solicitud.paso_actual = null;
    if (!solicitud.resuelto_en) solicitud.resuelto_en = entrada.fecha;
  } else {
    // Hito intermedio: estado permanece pendiente, avanza paso_actual
    solicitud.estado = "pendiente";
    const siguiente = pasos.find((p) => p.orden > pasoActual);
    solicitud.paso_actual = siguiente ? siguiente.orden : null;
  }

  logAuditoria(req, {
    accion: "aprobacion",
    entidad: "solicitudes",
    entidad_id: solicitud.id,
    detalle: `paso ${paso.orden} -> ${paso.estado_destino} por ${entrada.aprobador}`,
  });
  crearNotificacion(req.empresaId, {
    tipo: "aprobacion",
    titulo: `Solicitud: paso ${paso.orden} completado`,
    detalle: `${solicitud.titulo} -> ${paso.estado_destino}`,
    entidad_tipo: "solicitudes",
    entidad_id: solicitud.id,
    evento: "aprobacion",
  });
  return res.json(solicitud);
});

app.get("/api/solicitudes/:id/comentarios", authMiddleware, (req, res) => {
  const solicitud = solicitudes.find(
    (s) => s.id === Number(req.params.id) && s.empresa_id === req.empresaId
  );

  if (!solicitud) {
    return res.status(404).json({ message: "Solicitud no encontrada" });
  }

  const result = comentariosSolicitudes
    .filter((c) => c.solicitud_id === solicitud.id && c.empresa_id === req.empresaId)
    .sort((a, b) => new Date(a.fecha) - new Date(b.fecha));

  return res.json(result);
});

app.post("/api/solicitudes/:id/comentarios", authMiddleware, (req, res) => {
  const solicitud = solicitudes.find(
    (s) => s.id === Number(req.params.id) && s.empresa_id === req.empresaId
  );

  if (!solicitud) {
    return res.status(404).json({ message: "Solicitud no encontrada" });
  }

  const { contenido } = req.body || {};

  if (typeof contenido !== "string" || !contenido.trim()) {
    return res.status(400).json({ message: "El comentario no puede estar vacío" });
  }

  const user = USERS.find((u) => u.id === req.userId);

  const nuevo = {
    id: nextComentarioId++,
    solicitud_id: solicitud.id,
    autor: user ? user.nombre : "Usuario",
    contenido: contenido.trim(),
    fecha: new Date().toISOString(),
    empresa_id: req.empresaId,
  };

  comentariosSolicitudes.push(nuevo);
  logAuditoria(req, {
    accion: "comentario",
    entidad: "solicitudes",
    entidad_id: solicitud.id,
    detalle: nuevo.contenido,
  });
  return res.status(201).json(nuevo);
});

// ================= PROYECTOS =================

app.get("/api/proyectos", authMiddleware, (req, res) => {
  const result = proyectos
    .filter((p) => p.empresa_id === req.empresaId)
    .map((p) => ({ ...p, ...(calcularSla("proyectos", p) || {}) }));
  return res.json(result);
});

app.post("/api/proyectos", authMiddleware, (req, res) => {
  const { titulo, descripcion, fecha_limite } = req.body || {};

  if (typeof titulo !== "string" || !titulo.trim()) {
    return res.status(400).json({ message: "El título es obligatorio" });
  }
  if (typeof descripcion !== "string" || !descripcion.trim()) {
    return res.status(400).json({ message: "La descripción es obligatoria" });
  }
  if (
    fecha_limite !== undefined &&
    fecha_limite !== null &&
    fecha_limite !== "" &&
    isNaN(Date.parse(fecha_limite))
  ) {
    return res.status(400).json({ message: "fecha_limite debe ser una fecha ISO válida" });
  }

  // estado, responsable y empresa_id SIEMPRE vienen del JWT, nunca del body.
  const user = USERS.find((u) => u.id === req.userId);

  const nuevo = {
    id: nextProyectoId++,
    titulo: titulo.trim(),
    descripcion: descripcion.trim(),
    estado: "pendiente",
    responsable: user ? user.nombre : "Usuario",
    fecha: new Date().toISOString(),
    fecha_limite: fecha_limite ? new Date(fecha_limite).toISOString() : null,
    empresa_id: req.empresaId,
  };

  proyectos.push(nuevo);
  logAuditoria(req, {
    accion: "crear",
    entidad: "proyectos",
    entidad_id: nuevo.id,
    detalle: nuevo.titulo,
  });
  return res.status(201).json(nuevo);
});

app.patch("/api/proyectos/:id", authMiddleware, (req, res) => {
  const { estado } = req.body || {};

  if (!["pendiente", "en_progreso", "completado", "cancelado"].includes(estado)) {
    return res.status(400).json({
      message: "estado debe ser 'pendiente', 'en_progreso', 'completado' o 'cancelado'",
    });
  }

  const proyecto = proyectos.find(
    (p) => p.id === Number(req.params.id) && p.empresa_id === req.empresaId
  );

  if (!proyecto) {
    return res.status(404).json({ message: "Proyecto no encontrado" });
  }

  const estadoPrevio = proyecto.estado;
  proyecto.estado = estado;
  if ((estado === "completado" || estado === "cancelado") && !proyecto.resuelto_en) {
    proyecto.resuelto_en = new Date().toISOString();
  }

  logAuditoria(req, {
    accion: "estado",
    entidad: "proyectos",
    entidad_id: proyecto.id,
    detalle: `estado: ${estadoPrevio} -> ${estado}`,
  });
  if (estadoPrevio !== estado) {
    crearNotificacion(req.empresaId, {
      tipo: "estado",
      titulo: "Proyecto actualizado",
      detalle: `${proyecto.titulo} cambió a ${estado}`,
      entidad_tipo: "proyectos",
      entidad_id: proyecto.id,
      evento: "estado",
    });
  }
  return res.json(proyecto);
});

app.get("/api/proyectos/:id/comentarios", authMiddleware, (req, res) => {
  const proyecto = proyectos.find(
    (p) => p.id === Number(req.params.id) && p.empresa_id === req.empresaId
  );

  if (!proyecto) {
    return res.status(404).json({ message: "Proyecto no encontrado" });
  }

  const result = comentariosProyectos
    .filter((c) => c.proyecto_id === proyecto.id && c.empresa_id === req.empresaId)
    .sort((a, b) => new Date(a.fecha) - new Date(b.fecha));

  return res.json(result);
});

app.post("/api/proyectos/:id/comentarios", authMiddleware, (req, res) => {
  const proyecto = proyectos.find(
    (p) => p.id === Number(req.params.id) && p.empresa_id === req.empresaId
  );

  if (!proyecto) {
    return res.status(404).json({ message: "Proyecto no encontrado" });
  }

  const { contenido } = req.body || {};

  if (typeof contenido !== "string" || !contenido.trim()) {
    return res.status(400).json({ message: "El comentario no puede estar vacío" });
  }

  const user = USERS.find((u) => u.id === req.userId);

  const nuevo = {
    id: nextComentarioProyectoId++,
    proyecto_id: proyecto.id,
    autor: user ? user.nombre : "Usuario",
    contenido: contenido.trim(),
    fecha: new Date().toISOString(),
    empresa_id: req.empresaId,
  };

  comentariosProyectos.push(nuevo);
  logAuditoria(req, {
    accion: "comentario",
    entidad: "proyectos",
    entidad_id: proyecto.id,
    detalle: nuevo.contenido,
  });
  return res.status(201).json(nuevo);
});

// ================= DASHBOARD =================

app.get("/api/dashboard", authMiddleware, (req, res) => {
  const empresaSucesos = sucesos.filter((s) => s.empresa_id === req.empresaId);
  const empresaSolicitudes = solicitudes.filter((s) => s.empresa_id === req.empresaId);

  const porGravedad = {
    leve: 0,
    moderado: 0,
    grave: 0,
  };
  const porTipo = {
    Observación: 0,
    Incidente: 0,
    Accidente: 0,
  };
  const porEstado = {
    abierto: 0,
    en_proceso: 0,
    resuelto: 0,
  };

  empresaSucesos.forEach((s) => {
    if (porGravedad[s.nivel_gravedad] !== undefined) porGravedad[s.nivel_gravedad] += 1;
    if (porTipo[s.tipo] !== undefined) porTipo[s.tipo] += 1;
    if (porEstado[s.estado] !== undefined) porEstado[s.estado] += 1;
  });

  const actividad = [
    ...empresaSucesos.map((s) => ({
      tipo: "suceso",
      titulo: s.tipo,
      fecha: s.fecha,
      detalle: s.descripcion,
    })),
    ...empresaSolicitudes.map((s) => ({
      tipo: "solicitud",
      titulo: s.titulo,
      fecha: s.fecha,
      detalle: s.estado,
    })),
  ]
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
    .slice(0, 5);

  return res.json({
    total_sucesos: empresaSucesos.length,
    por_gravedad: porGravedad,
    por_tipo: porTipo,
    por_estado: porEstado,
    solicitudes_pendientes: empresaSolicitudes.filter((s) => s.estado === "pendiente").length,
    solicitudes_aprobadas: empresaSolicitudes.filter((s) => s.estado === "aprobada").length,
    actividad_reciente: actividad,
  });
});

app.get("/api/admin/dashboard", authMiddleware, requireAdmin, (req, res) => {
  const hoy = Date.now();
  const empresasActivas = empresas.filter((e) => e.estado === "activa");
  const empresasInactivas = empresas.filter((e) => e.estado === "inactiva");

  const licenciasPorVencer = empresasActivas.filter(
    (e) =>
      e.licencia_vencimiento &&
      new Date(e.licencia_vencimiento).getTime() >= hoy &&
      new Date(e.licencia_vencimiento).getTime() < hoy + 30 * _dia
  ).length;

  const licenciasVencidas = empresas.filter(
    (e) => e.licencia_vencimiento && new Date(e.licencia_vencimiento).getTime() < hoy
  ).length;

  const usuariosPorEmpresa = empresas
    .map((e) => ({
      empresa_id: e.id,
      empresa_nombre: e.nombre,
      cantidad: USERS.filter((u) => u.empresa_id === e.id).length,
    }))
    .filter((row) => row.cantidad > 0);

  return res.json({
    total_empresas: empresas.length,
    empresas_activas: empresasActivas.length,
    empresas_inactivas: empresasInactivas.length,
    licencias_por_vencer: licenciasPorVencer,
    licencias_vencidas: licenciasVencidas,
    total_usuarios: USERS.length,
    usuarios_por_empresa: usuariosPorEmpresa,
    planes: {
      basico: empresas.filter((e) => e.plan === "basico").length,
      pro: empresas.filter((e) => e.plan === "pro").length,
    },
  });
});

// ================= ADMIN (existentes) =================

app.get("/api/admin/empresas", authMiddleware, requireAdmin, (req, res) => {
  return res.json(empresas);
});

app.post("/api/admin/empresas", authMiddleware, requireAdmin, (req, res) => {
  const { nombre, plan, licencia_vencimiento } = req.body || {};

  if (typeof nombre !== "string" || !nombre.trim()) {
    return res.status(400).json({ message: "El nombre es obligatorio" });
  }
  if (!["basico", "pro"].includes(plan)) {
    return res.status(400).json({ message: "plan debe ser 'basico' o 'pro'" });
  }
  if (
    licencia_vencimiento !== undefined &&
    licencia_vencimiento !== null &&
    licencia_vencimiento !== "" &&
    isNaN(Date.parse(licencia_vencimiento))
  ) {
    return res.status(400).json({ message: "licencia_vencimiento debe ser una fecha ISO válida" });
  }

  const nueva = {
    id: nextEmpresaId++,
    nombre: nombre.trim(),
    estado: "activa",
    plan,
    licencia_vencimiento: licencia_vencimiento ? new Date(licencia_vencimiento).toISOString() : null,
    fecha_alta: new Date().toISOString(),
  };

  empresas.push(nueva);
  return res.status(201).json(nueva);
});

app.patch("/api/admin/empresas/:id", authMiddleware, requireAdmin, (req, res) => {
  const empresa = empresas.find((e) => e.id === Number(req.params.id));
  if (!empresa) {
    return res.status(404).json({ message: "Empresa no encontrada" });
  }

  const { nombre, estado, plan, licencia_vencimiento } = req.body || {};

  if (nombre !== undefined && (typeof nombre !== "string" || !nombre.trim())) {
    return res.status(400).json({ message: "El nombre no puede estar vacío" });
  }
  if (estado !== undefined && !["activa", "inactiva"].includes(estado)) {
    return res.status(400).json({ message: "estado debe ser 'activa' o 'inactiva'" });
  }
  if (plan !== undefined && !["basico", "pro"].includes(plan)) {
    return res.status(400).json({ message: "plan debe ser 'basico' o 'pro'" });
  }
  if (
    licencia_vencimiento !== undefined &&
    licencia_vencimiento !== null &&
    licencia_vencimiento !== "" &&
    isNaN(Date.parse(licencia_vencimiento))
  ) {
    return res.status(400).json({ message: "licencia_vencimiento debe ser una fecha ISO válida" });
  }

  if (nombre !== undefined) empresa.nombre = nombre.trim();
  if (estado !== undefined) empresa.estado = estado;
  if (plan !== undefined) empresa.plan = plan;
  if (licencia_vencimiento !== undefined) {
    empresa.licencia_vencimiento = licencia_vencimiento ? new Date(licencia_vencimiento).toISOString() : null;
  }

  return res.json(empresa);
});

app.get("/api/admin/empresas/:id", authMiddleware, requireAdmin, (req, res) => {
  const empresa = empresas.find((e) => e.id === Number(req.params.id));
  if (!empresa) {
    return res.status(404).json({ message: "Empresa no encontrada" });
  }

  const usuarios = USERS.filter((u) => u.empresa_id === empresa.id).map((u) => {
    const { password: _pw, ...safeUser } = u;
    return safeUser;
  });

  return res.json({
    ...empresa,
    usuarios,
    counts: {
      sucesos: sucesos.filter((s) => s.empresa_id === empresa.id).length,
      solicitudes: solicitudes.filter((s) => s.empresa_id === empresa.id).length,
      proyectos: proyectos.filter((p) => p.empresa_id === empresa.id).length,
    },
  });
});

app.get("/api/admin/usuarios", authMiddleware, requireAdmin, (req, res) => {
  const usuarios = USERS.map((u) => {
    const { password: _pw, ...safeUser } = u;
    const empresa = empresas.find((e) => e.id === u.empresa_id);
    return { ...safeUser, empresa_nombre: empresa ? empresa.nombre : null };
  }).sort((a, b) => a.id - b.id);
  return res.json(usuarios);
});

app.post("/api/admin/usuarios", authMiddleware, requireAdmin, (req, res) => {
  const { nombre, email, password, rol, empresa_id } = req.body || {};

  if (typeof nombre !== "string" || !nombre.trim()) {
    return res.status(400).json({ message: "El nombre es obligatorio" });
  }
  if (typeof email !== "string" || !email.includes("@") || !email.includes(".")) {
    return res.status(400).json({ message: "El email debe tener un formato válido" });
  }
  if (typeof password !== "string" || password.length < 6) {
    return res.status(400).json({ message: "La contraseña debe tener al menos 6 caracteres" });
  }
  if (!["usuario", "admin", "superadmin"].includes(rol)) {
    return res.status(400).json({ message: "rol debe ser 'usuario', 'admin' o 'superadmin'" });
  }
  if (
    empresa_id !== undefined &&
    empresa_id !== null &&
    empresa_id !== "" &&
    !empresas.some((e) => e.id === Number(empresa_id))
  ) {
    return res.status(400).json({ message: "La empresa indicada no existe" });
  }

  const nuevo = {
    id: nextUserId++,
    nombre: nombre.trim(),
    email: email.trim(),
    password,
    rol,
    empresa_id: empresa_id ? Number(empresa_id) : null,
  };

  USERS.push(nuevo);
  const { password: _pw, ...safeUser } = nuevo;
  return res.status(201).json(safeUser);
});

app.patch("/api/admin/usuarios/:id", authMiddleware, requireAdmin, (req, res) => {
  const user = USERS.find((u) => u.id === Number(req.params.id));
  if (!user) {
    return res.status(404).json({ message: "Usuario no encontrado" });
  }

  const { nombre, email, rol, empresa_id, password } = req.body || {};

  if (nombre !== undefined && (typeof nombre !== "string" || !nombre.trim())) {
    return res.status(400).json({ message: "El nombre no puede estar vacío" });
  }
  if (email !== undefined && (typeof email !== "string" || !email.includes("@") || !email.includes("."))) {
    return res.status(400).json({ message: "El email debe tener un formato válido" });
  }
  if (rol !== undefined && !["usuario", "admin", "superadmin"].includes(rol)) {
    return res.status(400).json({ message: "rol debe ser 'usuario', 'admin' o 'superadmin'" });
  }
  if (
    empresa_id !== undefined &&
    empresa_id !== null &&
    empresa_id !== "" &&
    !empresas.some((e) => e.id === Number(empresa_id))
  ) {
    return res.status(400).json({ message: "La empresa indicada no existe" });
  }
  if (password !== undefined && (typeof password !== "string" || password.length < 6)) {
    return res.status(400).json({ message: "La contraseña debe tener al menos 6 caracteres" });
  }

  if (nombre !== undefined) user.nombre = nombre.trim();
  if (email !== undefined) user.email = email.trim();
  if (rol !== undefined) user.rol = rol;
  if (empresa_id !== undefined) user.empresa_id = empresa_id ? Number(empresa_id) : null;
  if (password !== undefined) user.password = password;

  const { password: _pw, ...safeUser } = user;
  return res.json(safeUser);
});

app.get("/api/admin/licencias", authMiddleware, requireAdmin, (req, res) => {
  const hoy = Date.now();

  const resultado = empresas.map((e) => {
    let estado_licencia;
    let dias_restantes = null;

    if (e.estado === "inactiva") {
      estado_licencia = "inactiva";
    } else if (!e.licencia_vencimiento) {
      estado_licencia = "vigente";
    } else {
      const vencimiento = new Date(e.licencia_vencimiento).getTime();
      dias_restantes = Math.ceil((vencimiento - hoy) / _dia);
      if (vencimiento < hoy) estado_licencia = "vencida";
      else if (dias_restantes < 30) estado_licencia = "por_vencer";
      else estado_licencia = "vigente";
    }

    return {
      empresa_id: e.id,
      empresa_nombre: e.nombre,
      plan: e.plan,
      estado_licencia,
      licencia_vencimiento: e.licencia_vencimiento,
      dias_restantes,
    };
  });

  return res.json(resultado);
});

// ================= SLICE 1: AUDITORÍA =================

// AUD-2: admin empresa ve solo su empresa; usuario común -> 403
app.get("/api/auditoria", authMiddleware, requireEmpresaAdmin, (req, res) => {
  let result = auditoria.filter((a) => a.empresa_id === req.empresaId);

  const { entidad_tipo, desde, hasta } = req.query;
  if (entidad_tipo) result = result.filter((a) => a.entidad_tipo === entidad_tipo);
  if (desde) {
    const d = new Date(desde).getTime();
    if (!isNaN(d)) result = result.filter((a) => new Date(a.fecha).getTime() >= d);
  }
  if (hasta) {
    const h = new Date(hasta).getTime();
    if (!isNaN(h)) result = result.filter((a) => new Date(a.fecha).getTime() <= h);
  }

  return res.json(result.sort((a, b) => new Date(b.fecha) - new Date(a.fecha)));
});

// AUD-2: superadmin ve el log global (con filtros opcionales)
app.get("/api/admin/auditoria", authMiddleware, requireAdmin, (req, res) => {
  let result = auditoria.slice();

  const { entidad_tipo, empresa_id, desde, hasta } = req.query;
  if (entidad_tipo) result = result.filter((a) => a.entidad_tipo === entidad_tipo);
  if (empresa_id) result = result.filter((a) => a.empresa_id === Number(empresa_id));
  if (desde) {
    const d = new Date(desde).getTime();
    if (!isNaN(d)) result = result.filter((a) => new Date(a.fecha).getTime() >= d);
  }
  if (hasta) {
    const h = new Date(hasta).getTime();
    if (!isNaN(h)) result = result.filter((a) => new Date(a.fecha).getTime() <= h);
  }

  return res.json(result.sort((a, b) => new Date(b.fecha) - new Date(a.fecha)));
});

// ================= SLICE 2: SLA =================

// SLA-1: lectura abierta a todo usuario autenticado (D4); scoped por empresa
app.get("/api/sla-config", authMiddleware, (req, res) => {
  const configs = slaConfigs.filter((c) => c.empresa_id === req.empresaId);
  return res.json(configs);
});

// SLA-1: PUT upsert por (empresa_id, entidad_tipo); empresa_id SIEMPRE del JWT
app.put("/api/sla-config", authMiddleware, requireEmpresaAdmin, (req, res) => {
  const { entidad_tipo, horas_respuesta, horas_resolucion } = req.body || {};

  if (!["sucesos", "solicitudes", "proyectos"].includes(entidad_tipo)) {
    return res.status(400).json({ message: "entidad_tipo debe ser 'sucesos', 'solicitudes' o 'proyectos'" });
  }
  const hrsResp = Number(horas_respuesta);
  const hrsRes = Number(horas_resolucion);
  if (!Number.isFinite(hrsResp) || hrsResp <= 0) {
    return res.status(400).json({ message: "horas_respuesta debe ser un número mayor a 0" });
  }
  if (!Number.isFinite(hrsRes) || hrsRes <= 0) {
    return res.status(400).json({ message: "horas_resolucion debe ser un número mayor a 0" });
  }

  let config = slaConfigs.find(
    (c) => c.empresa_id === req.empresaId && c.entidad_tipo === entidad_tipo
  );
  if (!config) {
    config = { id: nextSlaConfigId++, empresa_id: req.empresaId, entidad_tipo };
    slaConfigs.push(config);
  }
  config.horas_respuesta = hrsResp;
  config.horas_resolucion = hrsRes;

  logAuditoria(req, {
    accion: "configurar_sla",
    entidad: entidad_tipo,
    entidad_id: null,
    detalle: `respuesta ${hrsResp}h / resolución ${hrsRes}h`,
  });
  return res.json(config);
});

// SLA-3: solo se opera sobre la config de la propia empresa (404 si no existe)
app.delete("/api/sla-config/:entidadTipo", authMiddleware, requireEmpresaAdmin, (req, res) => {
  const idx = slaConfigs.findIndex(
    (c) => c.empresa_id === req.empresaId && c.entidad_tipo === req.params.entidadTipo
  );
  if (idx === -1) {
    return res.status(404).json({ message: "Configuración no encontrada" });
  }
  const [removida] = slaConfigs.splice(idx, 1);
  logAuditoria(req, {
    accion: "configurar_sla",
    entidad: removida.entidad_tipo,
    entidad_id: null,
    detalle: "configuración eliminada",
  });
  return res.json({ message: "Configuración eliminada" });
});

// SLA-2 (task 2.4): agregación de vencimientos por empresa
app.get("/api/sla", authMiddleware, (req, res) => {
  const counts = { en_plazo: 0, por_vencer: 0, vencido: 0 };
  const items = [];
  const tipos = ["sucesos", "solicitudes", "proyectos"];

  tipos.forEach((tipo) => {
    const lista = tipo === "sucesos" ? sucesos : tipo === "solicitudes" ? solicitudes : proyectos;
    lista.forEach((e) => {
      if (e.empresa_id !== req.empresaId) return;
      const sla = calcularSla(tipo, e);
      if (!sla) return;
      counts[sla.sla_estado] += 1;
      items.push({
        entidad_tipo: tipo,
        entidad_id: e.id,
        titulo: tipo === "sucesos" ? e.descripcion : e.titulo,
        estado: e.estado,
        fecha: e.fecha,
        resuelto_en: e.resuelto_en || null,
        ...sla,
      });
    });
  });

  items.sort(
    (a, b) => new Date(a.sla_vencimiento_respuesta) - new Date(b.sla_vencimiento_respuesta)
  );
  return res.json({ counts, total: items.length, items });
});

// ================= SLICE 3: NOTIFICACIONES =================

// NOT-1/NOT-2: emite vencimientos lazy (dedup) y lista solo la empresa
app.get("/api/notificaciones", authMiddleware, (req, res) => {
  emitirVencimientosSla(req.empresaId);
  const items = notificaciones
    .filter((n) => n.empresa_id === req.empresaId)
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
  return res.json({ items, no_leidas: items.filter((n) => !n.leida).length });
});

// NOT-3: marcar una como leída (ajena -> 404)
app.patch("/api/notificaciones/:id", authMiddleware, (req, res) => {
  const notif = notificaciones.find(
    (n) => n.id === Number(req.params.id) && n.empresa_id === req.empresaId
  );
  if (!notif) {
    return res.status(404).json({ message: "Notificación no encontrada" });
  }
  notif.leida = true;
  return res.json(notif);
});

// NOT-3: marcar todas las de la empresa como leídas
app.patch("/api/notificaciones", authMiddleware, (req, res) => {
  notificaciones.forEach((n) => {
    if (n.empresa_id === req.empresaId) n.leida = true;
  });
  return res.json({ message: "Todas las notificaciones marcadas como leídas" });
});

// ================= SLICE 4: ADJUNTOS =================

app.post("/api/sucesos/:id/adjuntos", authMiddleware, (req, res) => handlePostAdjunto(req, res, "sucesos"));
app.get("/api/sucesos/:id/adjuntos", authMiddleware, (req, res) => handleGetAdjuntos(req, res, "sucesos"));
app.post("/api/solicitudes/:id/adjuntos", authMiddleware, (req, res) => handlePostAdjunto(req, res, "solicitudes"));
app.get("/api/solicitudes/:id/adjuntos", authMiddleware, (req, res) => handleGetAdjuntos(req, res, "solicitudes"));
app.post("/api/proyectos/:id/adjuntos", authMiddleware, (req, res) => handlePostAdjunto(req, res, "proyectos"));
app.get("/api/proyectos/:id/adjuntos", authMiddleware, (req, res) => handleGetAdjuntos(req, res, "proyectos"));

// ATT-2: descarga (metadata + base64); ajeno -> 404
app.get("/api/adjuntos/:id/descargar", authMiddleware, (req, res) => {
  const adjunto = adjuntos.find(
    (a) => a.id === Number(req.params.id) && a.empresa_id === req.empresaId
  );
  if (!adjunto) {
    return res.status(404).json({ message: "Adjunto no encontrado" });
  }
  return res.json({
    nombre: adjunto.nombre_archivo,
    tipo: adjunto.mime,
    base64: adjunto.data_base64,
  });
});

// ================= SLICE 5: REPORTES =================

const ESTADOS_DOMINIO = {
  sucesos: ["abierto", "en_proceso", "resuelto", "cerrado"],
  solicitudes: ["pendiente", "aprobada", "rechazada"],
  proyectos: ["pendiente", "en_progreso", "completado", "cancelado"],
};

// REP-1: conteos por estado y sla_estado, scoped empresa
function handleReportes(req, res, scope) {
  const { entidad_tipo = "sucesos", estado, desde, hasta, empresa_id } = req.query;
  const lista =
    entidad_tipo === "sucesos" ? sucesos
    : entidad_tipo === "solicitudes" ? solicitudes
    : entidad_tipo === "proyectos" ? proyectos
    : null;

  if (!lista) {
    return res.status(400).json({ message: "entidad_tipo debe ser 'sucesos', 'solicitudes' o 'proyectos'" });
  }

  let items = lista;
  if (scope === "empresa") {
    items = items.filter((i) => i.empresa_id === req.empresaId);
  } else if (empresa_id) {
    items = items.filter((i) => i.empresa_id === Number(empresa_id));
  }
  if (estado) items = items.filter((i) => i.estado === estado);
  if (desde) {
    const d = new Date(desde).getTime();
    if (!isNaN(d)) items = items.filter((i) => new Date(i.fecha).getTime() >= d);
  }
  if (hasta) {
    const h = new Date(hasta).getTime();
    if (!isNaN(h)) items = items.filter((i) => new Date(i.fecha).getTime() <= h);
  }

  const por_estado = Object.fromEntries((ESTADOS_DOMINIO[entidad_tipo] || []).map((k) => [k, 0]));
  items.forEach((i) => {
    if (por_estado[i.estado] !== undefined) por_estado[i.estado] += 1;
  });

  const por_sla_estado = { en_plazo: 0, por_vencer: 0, vencido: 0 };
  items.forEach((i) => {
    const sla = calcularSla(entidad_tipo, i);
    if (sla && sla.sla_estado) por_sla_estado[sla.sla_estado] += 1;
  });

  return res.json({
    entidad_tipo,
    total: items.length,
    por_estado,
    por_sla_estado,
  });
}

app.get("/api/reportes/agregaciones", authMiddleware, (req, res) => handleReportes(req, res, "empresa"));

app.get("/api/admin/reportes/agregaciones", authMiddleware, requireAdmin, (req, res) =>
  handleReportes(req, res, "global")
);

// ================= SLICE 6: FLUJOS DE APROBACIÓN =================

// Empresa: lectura abierta a usuarios autenticados (para UI dinámica);
// escritura restringida a admin de empresa (APF-1).
app.get("/api/flujos-aprobacion", authMiddleware, (req, res) => {
  const pasos = flujosAprobacion
    .filter((f) => f.empresa_id === req.empresaId)
    .sort((a, b) => a.orden - b.orden);
  return res.json(pasos);
});

// APF-1: guardar flujo reemplaza los pasos de la empresa para la entidad
app.post("/api/flujos-aprobacion", authMiddleware, requireEmpresaAdmin, (req, res) => {
  const { entidad = "solicitud", nombre = "Flujo de aprobación", pasos = [] } = req.body || {};

  if (!["solicitud"].includes(entidad)) {
    return res.status(400).json({ message: "entidad debe ser 'solicitud'" });
  }
  const error = validarPasosFlujo(pasos);
  if (error) {
    return res.status(400).json({ message: error });
  }

  flujosAprobacion = flujosAprobacion.filter(
    (f) => !(f.empresa_id === req.empresaId && f.entidad === entidad)
  );
  const creados = pasos
    .slice()
    .sort((a, b) => Number(a.orden) - Number(b.orden))
    .map((p) => {
      const paso = {
        id: nextFlujoId++,
        empresa_id: req.empresaId,
        entidad,
        nombre,
        orden: Number(p.orden),
        rol_requerido: p.rol_requerido,
        estado_destino: p.estado_destino.trim(),
        aprobador_id:
          p.aprobador_id !== undefined && p.aprobador_id !== null && p.aprobador_id !== ""
            ? Number(p.aprobador_id)
            : null,
      };
      flujosAprobacion.push(paso);
      return paso;
    });

  logAuditoria(req, {
    accion: "configurar_flujo",
    entidad: "solicitud",
    entidad_id: null,
    detalle: `flujo '${nombre}' con ${creados.length} pasos`,
  });
  return res.status(201).json(creados);
});

// Actualizar un paso individual
app.put("/api/flujos-aprobacion/:id", authMiddleware, requireEmpresaAdmin, (req, res) => {
  const paso = flujosAprobacion.find(
    (f) => f.id === Number(req.params.id) && f.empresa_id === req.empresaId
  );
  if (!paso) {
    return res.status(404).json({ message: "Paso de flujo no encontrado" });
  }

  const { orden, rol_requerido, estado_destino, aprobador_id } = req.body || {};

  if (orden !== undefined) {
    if (orden === null || orden === "" || isNaN(Number(orden))) {
      return res.status(400).json({ message: "orden inválido" });
    }
    const dup = flujosAprobacion.find(
      (f) =>
        f.empresa_id === req.empresaId && f.entidad === paso.entidad && f.orden === Number(orden) && f.id !== paso.id
    );
    if (dup) return res.status(400).json({ message: `orden duplicado: ${orden}` });
    paso.orden = Number(orden);
  }
  if (rol_requerido !== undefined) {
    if (!ROLES_FLUJO.includes(rol_requerido)) {
      return res.status(400).json({ message: "rol_requerido debe ser admin, usuario o superadmin" });
    }
    paso.rol_requerido = rol_requerido;
  }
  if (estado_destino !== undefined) {
    if (typeof estado_destino !== "string" || !estado_destino.trim()) {
      return res.status(400).json({ message: "estado_destino no puede estar vacío" });
    }
    paso.estado_destino = estado_destino.trim();
  }
  if (aprobador_id !== undefined) {
    paso.aprobador_id = aprobador_id ? Number(aprobador_id) : null;
  }

  logAuditoria(req, {
    accion: "configurar_flujo",
    entidad: "solicitud",
    entidad_id: null,
    detalle: `paso ${paso.orden} actualizado`,
  });
  return res.json(paso);
});

// Eliminar un paso individual (APF-3: quedando la lista vacía -> default simple)
app.delete("/api/flujos-aprobacion/:id", authMiddleware, requireEmpresaAdmin, (req, res) => {
  const idx = flujosAprobacion.findIndex(
    (f) => f.id === Number(req.params.id) && f.empresa_id === req.empresaId
  );
  if (idx === -1) {
    return res.status(404).json({ message: "Paso de flujo no encontrado" });
  }
  const [removido] = flujosAprobacion.splice(idx, 1);
  logAuditoria(req, {
    accion: "configurar_flujo",
    entidad: "solicitud",
    entidad_id: null,
    detalle: `paso ${removido.orden} eliminado`,
  });
  return res.status(204).end();
});

// Limpiar todos los pasos de la entidad (comodidad para APF-3)
app.delete("/api/flujos-aprobacion", authMiddleware, requireEmpresaAdmin, (req, res) => {
  const { entidad = "solicitud" } = req.query;
  flujosAprobacion = flujosAprobacion.filter(
    (f) => !(f.empresa_id === req.empresaId && f.entidad === entidad)
  );
  logAuditoria(req, {
    accion: "configurar_flujo",
    entidad: "solicitud",
    entidad_id: null,
    detalle: "flujo eliminado por completo",
  });
  return res.status(204).end();
});

// Vía superadmin (D5): /api/admin/flujos con empresa_id explícito en body
app.get("/api/admin/flujos", authMiddleware, requireAdmin, (req, res) => {
  const { empresa_id } = req.query;
  let pasos = flujosAprobacion;
  if (empresa_id) pasos = pasos.filter((f) => f.empresa_id === Number(empresa_id));
  pasos = pasos.slice().sort((a, b) => a.empresa_id - b.empresa_id || a.orden - b.orden);
  return res.json(pasos);
});

app.post("/api/admin/flujos", authMiddleware, requireAdmin, (req, res) => {
  const { empresa_id, entidad = "solicitud", nombre = "Flujo de aprobación", pasos = [] } = req.body || {};

  if (empresa_id === undefined || empresa_id === null || empresa_id === "" || isNaN(Number(empresa_id))) {
    return res.status(400).json({ message: "empresa_id es obligatorio" });
  }
  if (!empresas.some((e) => e.id === Number(empresa_id))) {
    return res.status(400).json({ message: "La empresa indicada no existe" });
  }
  if (!["solicitud"].includes(entidad)) {
    return res.status(400).json({ message: "entidad debe ser 'solicitud'" });
  }
  const error = validarPasosFlujo(pasos);
  if (error) {
    return res.status(400).json({ message: error });
  }

  const empresaId = Number(empresa_id);
  flujosAprobacion = flujosAprobacion.filter(
    (f) => !(f.empresa_id === empresaId && f.entidad === entidad)
  );
  const creados = pasos
    .slice()
    .sort((a, b) => Number(a.orden) - Number(b.orden))
    .map((p) => {
      const paso = {
        id: nextFlujoId++,
        empresa_id: empresaId,
        entidad,
        nombre,
        orden: Number(p.orden),
        rol_requerido: p.rol_requerido,
        estado_destino: p.estado_destino.trim(),
        aprobador_id:
          p.aprobador_id !== undefined && p.aprobador_id !== null && p.aprobador_id !== ""
            ? Number(p.aprobador_id)
            : null,
      };
      flujosAprobacion.push(paso);
      return paso;
    });

  logAuditoria(req, {
    accion: "configurar_flujo",
    entidad: "solicitud",
    entidad_id: null,
    detalle: `flujo '${nombre}' (empresa ${empresaId}) con ${creados.length} pasos`,
  });
  return res.status(201).json(creados);
});

app.put("/api/admin/flujos/:id", authMiddleware, requireAdmin, (req, res) => {
  const paso = flujosAprobacion.find((f) => f.id === Number(req.params.id));
  if (!paso) {
    return res.status(404).json({ message: "Paso de flujo no encontrado" });
  }

  const { orden, rol_requerido, estado_destino, aprobador_id } = req.body || {};

  if (orden !== undefined) {
    if (orden === null || orden === "" || isNaN(Number(orden))) {
      return res.status(400).json({ message: "orden inválido" });
    }
    const dup = flujosAprobacion.find(
      (f) =>
        f.empresa_id === paso.empresa_id && f.entidad === paso.entidad && f.orden === Number(orden) && f.id !== paso.id
    );
    if (dup) return res.status(400).json({ message: `orden duplicado: ${orden}` });
    paso.orden = Number(orden);
  }
  if (rol_requerido !== undefined) {
    if (!ROLES_FLUJO.includes(rol_requerido)) {
      return res.status(400).json({ message: "rol_requerido debe ser admin, usuario o superadmin" });
    }
    paso.rol_requerido = rol_requerido;
  }
  if (estado_destino !== undefined) {
    if (typeof estado_destino !== "string" || !estado_destino.trim()) {
      return res.status(400).json({ message: "estado_destino no puede estar vacío" });
    }
    paso.estado_destino = estado_destino.trim();
  }
  if (aprobador_id !== undefined) {
    paso.aprobador_id = aprobador_id ? Number(aprobador_id) : null;
  }

  logAuditoria(req, {
    accion: "configurar_flujo",
    entidad: "solicitud",
    entidad_id: null,
    detalle: `paso ${paso.orden} actualizado (empresa ${paso.empresa_id})`,
  });
  return res.json(paso);
});

app.delete("/api/admin/flujos/:id", authMiddleware, requireAdmin, (req, res) => {
  const idx = flujosAprobacion.findIndex((f) => f.id === Number(req.params.id));
  if (idx === -1) {
    return res.status(404).json({ message: "Paso de flujo no encontrado" });
  }
  flujosAprobacion.splice(idx, 1);
  logAuditoria(req, {
    accion: "configurar_flujo",
    entidad: "solicitud",
    entidad_id: null,
    detalle: "paso de flujo eliminado (global)",
  });
  return res.status(204).end();
});

app.listen(PORT, () => {
  console.log(`Mock server corriendo en http://localhost:${PORT}`);
});