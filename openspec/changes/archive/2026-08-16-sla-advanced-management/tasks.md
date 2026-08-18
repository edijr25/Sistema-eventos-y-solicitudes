# Tasks: SLA & Advanced Management

## Review Workload Forecast

| Field | Value |
|-------|-------|
| Estimated changed lines | ~2500-2900 (adds+dels) |
| 400-line budget risk | High |
| Chained PRs recommended | Yes |
| Suggested split | 7 slices → commits verificables en UN solo PR |
| Delivery strategy | single-pr (límite 800 líneas) |
| Chain strategy | size-exception |

Decision needed before apply: Yes
Chained PRs recommended: Yes
Chain strategy: size-exception
400-line budget risk: High

> ⚠️ **DECISIÓN REQUERIDA**: la estimación total (~2500-2900 líneas) EXCEDE incluso el límite de 800 que elegiste para el PR único. Necesitás `size:exception` explícito antes de apply, o pasar a chained PRs (1 PR por slice). El plan mantiene 7 slices como commits verificables en orden, aptos para cualquiera de las dos vías.

### Suggested Work Units (slices → commits verificables)

| Unit | Goal | Focused test command | Runtime harness | Rollback boundary |
|------|------|----------------------|-----------------|-------------------|
| 0 | Infra mock base | `node mock-server/index.js` boots; login 200 | node + curl login empresa 1 | aditivo; 0 contratos tocados |
| 1 | Auditoría | `curl /api/auditoria` (admin) 200; usuario 403 | login admin → curl con filtros | quitar feature + endpoints + ruta |
| 2 | SLA | `curl -X PUT /api/sla-config` 200; GET sucesos con `sla_estado` | login admin → PUT config → GET | quitar config + helpers + feature |
| 3 | Notificaciones | `curl /api/notificaciones` 200; dedup vencido | PATCH suceso → GET → re-GET (no duplica) | quitar array + endpoints + campanita |
| 4 | Adjuntos | `curl -X POST /api/sucesos/1/adjuntos` 201; vacío 400 | login → POST base64 → GET listar | quitar endpoints + AdjuntosSection |
| 5 | Reportes | `curl /api/reportes/agregaciones` conteos 200 | login → GET agregaciones → export CSV | quitar endpoint + feature + exportCsv |
| 6 | Flujos aprobación | `curl -X POST /api/flujos-aprobacion` 201; PATCH paso a paso 200 | admin crea flujo → PATCH solicitud por pasos | quitar arrays + endpoints + tab + cambios solicitudes |

Cada slice termina con `npm run build` en `frontend-ssa/`.

## Slice 0: Infraestructura mock base (`mock-server/index.js`)

- [x] 0.1 `app.use(express.json({ limit: "10mb" }))` (reemplaza default; base64 5MB rompería ATT-1) — verificar: adjuntos grandes aceptados.
- [x] 0.2 Agregar middleware `requireEmpresaAdmin` junto a `requireAdmin` (superadmin → next; admin con `req.empresaId` → next; resto 403) — verificar: curl rol usuario → 403.
- [x] 0.3 Agregar helper `logAuditoria(req, {accion, entidad, entidad_id, detalle})` (lee `req.user`/`req.empresaId`) — SIN inyectar aún — verificar: servidor arranca sin errores.
- [x] 0.4 Agregar constante `UMBRAL_POR_VENCER = 0.25` (D2) — verificar: usada por helpers SLA del slice 2.

## Slice 1: Auditoría (violeta)

- [x] 1.1 Array `auditoria` + `GET /api/auditoria` (requireEmpresaAdmin; filtros `entidad_tipo|desde|hasta`; scoped empresa) + `GET /api/admin/auditoria` (requireAdmin, global) — verificar AUD-2: admin solo su empresa, superadmin todo, usuario 403.
- [x] 1.2 Inyectar `logAuditoria` en ~12 handlers (crear/editar/estado/comentarios de sucesos, solicitudes, proyectos + adjuntos) — verificar AUD-1: tras POST `/api/sucesos`, GET `/api/auditoria` incluye accion "crear"; comentario y adjunto auditados.
- [x] 1.3 `frontend-ssa/src/api/auditoria.api.js` (getAuditoria, getAuditoriaAdmin con filtros).
- [x] 1.4 `frontend-ssa/src/features/auditoria/` (AuditoriaList + AuditoriaView, badge violet) + página `/auditoria` en `App.jsx` + ítem `Sidebar.jsx` solo admin empresa — verificar: navegación muestra bitácora; usuario común no ve ruta.
- [x] 1.5 `AdminPage.jsx` tab "Auditoría" (superadmin, global) — verificar build + navegación.

## Slice 2: SLA (ámbar)

- [x] 2.1 Array `slaConfigs` + `GET/PUT/DELETE /api/sla-config` (requireEmpresaAdmin; `empresa_id` del JWT nunca del body; PUT upsert por `entidad_tipo`) — verificar SLA-1: PUT 200 con empresa_id del JWT, usuario 403; SLA-3: config ajena 404.
- [x] 2.2 PATCH suceso → `resuelto` registra `resuelto_en` (backfill) — verificar SLA-2: suceso resuelto con `resuelto_en` presente.
- [x] 2.3 Helpers `calcularSla(entity)` (`sla_vencimiento_respuesta/resolucion`, `sla_estado` con UMBRAL_POR_VENCER) + derivar en GET `/api/sucesos` y `/:id` — verificar SLA-2: 2h/24h → `en_plazo`; 20h/24h → `por_vencer`; resuelto >72h → `vencido`; sin config → sin campos.
- [x] 2.4 `GET /api/sla` (agregación empresa: counts en_plazo/por_vencer/vencido) — verificar curl 200 solo empresa.
- [x] 2.5 `frontend-ssa/src/api/sla.api.js`.
- [x] 2.6 `frontend-ssa/src/features/sla/` (SlaPage badges ámbar + SlaConfigModal solo admin empresa) + ruta `/sla` + `Sidebar.jsx` — verificar build + navegación; modal oculto a usuario.

## Slice 3: Notificaciones (azul)

- [x] 3.1 Array `notificaciones` + generación en handlers de transición de estado (sucesos/solicitudes/proyectos) — verificar NOT-1: PATCH suceso → GET `/api/notificaciones` incluye `leida: false`.
- [x] 3.2 Helper `emitirVencimientosSla(empresaId)` al inicio de GET `/api/notificaciones` con dedup (`sla_vencido` por entidad ya existe → no duplica) — verificar NOT-1: dos GETs, una sola notif (D1).
- [x] 3.3 `GET /api/notificaciones` (solo empresa, sort desc, `{items, no_leidas}`) + `PATCH /api/notificaciones/:id` + `PATCH /api/notificaciones` (todas) — verificar NOT-2/NOT-3: PATCH baja `no_leidas`; id ajeno 404; listado solo empresa.
- [x] 3.4 `frontend-ssa/src/api/notificaciones.api.js`.
- [x] 3.5 Campanita con badge `no_leidas` + dropdown panel en `AppLayout.jsx`/`Sidebar.jsx` — verificar: badge "2" con 2 no leídas; marcar leída actualiza.

## Slice 4: Adjuntos (color anfitrión)

- [x] 4.1 Array `adjuntos` + `POST/GET /api/{sucesos|solicitudes|proyectos}/:id/adjuntos` (requeridos `nombre`/`tipo`/`base64`; `tamaño` == decodificado; mime ∈ {pdf,png,jpeg,txt,doc,docx}; ≤5MB → 400; entidad ajena 404) — verificar ATT-1: 201 + listado; vacío 400; ajena 404.
- [x] 4.2 `GET /api/adjuntos/:id/descargar` (ajeno 404) — verificar ATT-2: 200 con nombre/tipo/base64.
- [x] 4.3 `frontend-ssa/src/api/adjuntos.api.js` (subir/listar/descargar con Blob).
- [x] 4.4 `frontend-ssa/src/components/Adjuntos/AdjuntosSection.jsx` + integrar en `SucesoDetalleModal.jsx`, `SolicitudDetalleModal.jsx`, `ProyectoDetalleModal.jsx` — verificar: subida y descarga desde cada modal.

## Slice 5: Reportes (verde)

- [x] 5.1 `GET /api/reportes/agregaciones` (filtros `entidad_tipo|estado|desde|hasta`; conteos por estado + sla_estado; scoped empresa) + `GET /api/admin/reportes/agregaciones` — verificar REP-1: {abiertos:2, resueltos:3, total:5}; período vacío → ceros; solo empresa.
- [x] 5.2 `frontend-ssa/src/lib/exportCsv.js` (Blob client-side, separador ";") — verificar REP-2: CSV con datos y CSV solo headers con vacío.
- [x] 5.3 `frontend-ssa/src/api/reportes.api.js`.
- [x] 5.4 `frontend-ssa/src/features/reportes/` (ReportesPage: filtros + Recharts desde `chartTheme.js` + botón "Exportar CSV") + ruta `/reportes` + `Sidebar.jsx` — verificar build + navegación + descarga.

## Slice 6: Flujos de aprobación (azul solicitudes) — más riesgoso

- [x] 6.1 Arrays `flujosAprobacion` + `aprobaciones`; CRUD `/api/flujos-aprobacion` (requireEmpresaAdmin, JWT) + `/api/admin/flujos` (requireAdmin, `empresa_id` en body — excepción explícita) — verificar APF-1: 201; GET ordenado; 401 sin token.
- [x] 6.2 Validación en guardado: `orden` único, `rol_requerido`/`estado_destino` no vacíos, último paso terminal (`aprobada`/`rechazada`) — verificar APF-1: paso inválido → 400.
- [x] 6.3 PATCH `/api/solicitudes/:id` flujo-aware: sin flujo → default aprobada|rechazada + `revisado_por/en` (APF-3); con flujo → valida `paso_actual`/`orden`/`rol_requerido`/`aprobador_id` → 400/403; avanza `paso_actual` + push `historial_aprobaciones` + `logAuditoria` + notif; terminal solo al último paso; rechazo siempre terminal; ajena 404 — verificar APF-2: paso 1 → estado sigue `pendiente` + `paso_actual: 2`; skip paso → 400; rol insuficiente → 403; último paso → `aprobada`.
- [x] 6.4 `frontend-ssa/src/api/flujos.api.js`.
- [x] 6.5 `AdminPage.jsx` tab "Flujos" + `features/admin/AdminFlujos.jsx` (superadmin: selector empresa; admin empresa: su flujo) — verificar: CRUD por rol.
- [x] 6.6 `SolicitudesList.jsx` + `SolicitudDetalleModal.jsx`: botones dinámicos según flujo/`paso_actual` + vista historial (pasos, aprobador, fecha) — verificar: sin flujo conserva aprobar/rechazar; con flujo muestra paso actual + historial.

## Dependencias

- Slice 6 usa `requireEmpresaAdmin` (0.2) y `logAuditoria` (0.3); notifs de aprobación (3.1) dependen del PATCH de 6.3 → orden seguro: 0 → 1..5 → 6.
- Regla sagrada: `empresa_id` solo del JWT en `/api/*`; en body solo vía `/api/admin/*`.
- Contractos existentes intactos; cada slice es un commit verificable (work-unit-commits) — el PR único agrupa los 7 en orden.