# Design: SLA & Advanced Management

## Technical Approach

6 features sobre el patrón existente (arrays en memoria + endpoints scoped por JWT; `features/{List,Modal,Badges}` + `api/*.api.js` + page + ruta + Sidebar). Cero deps nuevas; `empresa_id` siempre del JWT; superadmin solo vía `/api/admin/*`. SLA/vencimientos: derivados en lectura (helpers), nunca persistidos salvo `resuelto_en`. Tokens por módulo: SLA accent · notifs info · reportes success · auditoría violet; adjuntos/flujos usan el del anfitrión.

## Architecture Decisions

### D1. Vencimiento SLA lazy-on-read (sin cron)

Job/cron ✗ (no existe infraestructura); generar en cada PATCH ✗ (no cubre vencidos del seed); **generar en GET /api/notificaciones** ✓ — se observa al leer; dedup garantiza una sola emisión.

Algoritmo — helper `emitirVencimientosSla(empresaId)` al inicio del GET: por cada entidad abierta con config, computar `sla_estado`; si `vencido` y NO existe `{entidad_tipo, entidad_id, evento:"sla_vencido"}` (dedup con `some()`), crear. Re-lecturas no duplican (NOT-1).

```
GET /api/notificaciones → emitirVencimientosSla()
  sla_estado==="vencido" && !existe(clave) → push
  → filter(empresa) → sort desc → {items, no_leidas}
```

### D2. Umbral 25% "por vencer"

**Constante en código** (`UMBRAL_POR_VENCER = 0.25`) ✓ — spec fija 25%, sin demanda real; configurable por empresa ✗ inflaría modelo/UI/validación sin valor. Promovible luego sin romper contrato.

### D3. Estados de solicitud en flujos

Estados dinámicos en `estado` ✗ (rompe agrupación/badges). **`estado` estático + `paso_actual` + `historial_aprobaciones`** ✓ — el escenario literal APF-2 ("en_revision" en estado) se mapea a progreso.

Contrato: `estado ∈ {pendiente, aprobada, rechazada}`; `paso_actual ∈ {null,1..N}`; `historial_aprobaciones: [{paso_orden, estado_destino, aprobador, rol, accion, fecha, comentario?}]`. `estado_destino` = hito del paso; el último debe ser `aprobada`/`rechazada` (terminal). `PATCH /api/solicitudes/:id {estado:<hito>, comentario?}`: valida paso previo, `rol_requerido`, `aprobador_id`, orden → 400/403; avanza `paso_actual` + historial; rechazo siempre terminal. Sin flujo → default (APF-3).

### D4. Middleware requireEmpresaAdmin

```js
function requireEmpresaAdmin(req, res, next) {
  if (req.userRol === "superadmin") return next();
  if (req.userRol === "admin" && req.empresaId != null) return next();
  return res.status(403).json({ message: "Solo el administrador de la empresa puede acceder" });
}
```

Usos: PUT/DELETE `/api/sla-config`, GET `/api/auditoria`, CRUD `/api/flujos-aprobacion`; lecturas (GET `/api/sla-config`, reportes) abiertas a todo usuario autenticado.

### D5. Flujos: doble vía, misma regla sagrada

Solo `/api/admin/flujos` ✗ (excluye admin empresa, APF-1); solo `/api/flujos-aprobacion` ✗ (superadmin no configura otras empresas); **ambas** ✓ — empresa: `/api/flujos-aprobacion` (requireEmpresaAdmin, JWT); superadmin: `/api/admin/flujos` (requireAdmin, empresa_id en body — excepción explícita). Comparten `flujosAprobacion`.

## Data Flow

```
PATCH /api/solicitudes/:id {estado}
  ¿flujo? no → default: aprobada|rechazada + revisado_por/en
  sí → valida paso_actual → historial.push → paso_actual++ → ¿terminal? estado + revisado_*
  + logAuditoria + notif.
```

## File Changes

| Archivo | Acción | Descripción |
|---|---|---|
| `mock-server/index.js` | Modify | +6 arrays; `resuelto_en`; helpers SLA/notifs/auditoría; `express.json({limit:"10mb"})`; ~16 endpoints |
| `features/{sla,notificaciones,reportes,auditoria}/` | Create | SlaPage (vencimientos + badges + modal config admin); Campanita (badge + dropdown); ReportesPage (filtros + Recharts + CSV); AuditoriaList + /auditoria (admin) |
| `components/Adjuntos/AdjuntosSection.jsx` | Create | subir/listar/descargar; en los 3 DetalleModal |
| `features/admin/{AdminFlujos,AdminAuditoria}.jsx` | Create | tabs superadmin (Flujos con selector; Auditoría global) |
| `src/api/` (6 nuevos) | Create | sla/notificaciones/adjuntos/auditoria/reportes/flujos `.api.js` |
| `src/{App,Sidebar,AppLayout}.jsx` | Modify | rutas /reportes /sla /auditoria; nav por rol; campanita |
| `features/solicitudes/*` | Modify | botones dinámicos por flujo + historial |
| `src/lib/exportCsv.js` | Create | Blob client-side, separador ";" |

## Interfaces / Contracts

```js
// slaConfigs:       [{id, empresa_id, entidad_tipo, horas_respuesta, horas_resolucion}]  // array, no campo en empresa
// campos SLA derivados en GETs: sla_vencimiento_respuesta, sla_vencimiento_resolucion, sla_estado
// notificaciones:   {id, empresa_id, usuario_id?, tipo, titulo, detalle, leida, fecha, entidad_tipo, entidad_id, evento}
// adjuntos:         {id, entidad_tipo, entidad_id, nombre_archivo, mime, tamano, subido_por, subido_en, empresa_id, data_base64}
// auditoria:        {id, empresa_id, usuario, accion, entidad, entidad_id, detalle, fecha} — logAuditoria(req, ...)
// flujosAprobacion: [{id, empresa_id, entidad:"solicitud", nombre, activo, pasos:[{orden, rol_requerido, estado_destino, aprobador_id?}]}]
// aprobaciones:     {id, solicitud_id, empresa_id, paso_orden, aprobador, accion, fecha, comentario?}
```

Endpoints: GET/PUT/DELETE `/api/sla-config` · GET `/api/sla` · GET `/api/notificaciones` + PATCH `/:id` + PATCH `/` (leer-todas; spec sobre POST `/:id/leida`) · POST/GET `/api/{entidad}/:id/adjuntos` + GET `/api/adjuntos/:id/descargar` · GET `/api/auditoria` (filtros) + `/api/admin/auditoria` · GET `/api/reportes/agregaciones` + `/api/admin/reportes/agregaciones` · CRUD `/api/flujos-aprobacion` + `/api/admin/flujos` · PATCH `/api/solicitudes/:id` flujo-aware. Adjuntos: `tamano` == base64, ≤5MB, mime ∈ {pdf,png,jpeg,txt,doc,docx} → 400. Ajeno → 404.

## Testing Strategy

Sin runner (strict_tdd:false): `npm run build` + validación manual de escenarios. Claves: dedup vencimiento (NOT-1); 404 ajeno (SLA-3/ATT/APF); 403 rol (SLA-1/APF-2/AUD-2); 400 adjunto/paso fuera de orden; default sin flujo (APF-3); CSV vacío (REP-2).

## Threat Matrix

N/A — solo agrega rutas de datos en memoria al mock: sin routing externo, shell, subprocesos, automatización VCS/PR, clasificación de ejecutables ni integración de procesos; todas las filas N/A por el mismo motivo.

## Migration / Rollout

No migración. `resuelto_en` aditivo. Rollback por feature; contratos existentes intactos.

## Open Questions

- [ ] APF-2 literal ("en_revision") vs modelo D3: ¿ajustar spec?
- [ ] `express.json({limit:"10mb"})` (default 100kb rompe adjuntos 5MB): ¿confirmado?
- [ ] Marcar leída: PATCH (spec) vs POST `/:id/leida`: ¿conforme?