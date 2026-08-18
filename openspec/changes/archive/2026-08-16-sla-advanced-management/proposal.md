# Proposal: SLA & Advanced Management

## Intent

Empresas del SSA Manager operan sin control de tiempos: no hay SLA por empresa, ni seguimiento de vencimientos, ni auditoría, ni reportes. Sucesos ni siquiera registran `resuelto_en`. Este cambio agrega 6 features coordinadas — SLA, notificaciones, adjuntos, auditoría, reportes y flujos de aprobación configurables — para que los admin de empresa puedan gobernar plazos, rastrear actividad y decidir con datos.

## Scope

### In Scope
- **SLA**: admin define tiempos (respuesta/resolución) por empresa y tipo de entidad; el mock calcula vencimiento y estado (`en_plazo`/`por_vencer`/`vencido`) sobre `fecha` y nuevo `resuelto_en`.
- **Notificaciones**: campanita en AppLayout; listado + marcar leída; el mock registra eventos (transiciones de estado, vencimientos) sin envío real.
- **Adjuntos**: subida simulada (nombre, tipo, tamaño, base64) en memoria, ligada a entidades; descargable desde DetalleModal.
- **Auditoría**: bitácora quién-qué-cuándo de crear/editar/estado/comentarios/adjuntos/aprobaciones; vista para admin.
- **Reportes**: agregaciones por empresa/entidad/estado/período + export CSV client-side (Blob).
- **Flujos de aprobación**: configurables por empresa (superadmin/admin empresa); reemplazan el aprobar/rechazar fijo de solicitudes.

### Out of Scope
- Envío real de emails/WhatsApp (solo registro simulado)
- Archivos en disco (base64 en memoria)
- 2FA / autenticación
- Migración a base de datos real
- Permisos finos (se mantiene admin|usuario|superadmin)
- UI de gestión de flujos para usuario común

## Capabilities

### New Capabilities
- `sla-management`: configuración por empresa + cálculo de vencimientos y estado SLA
- `notifications`: eventos, campanita, listado, marcado leído
- `attachments`: subida/descarga base64 por entidad
- `audit-trail`: bitácora quién-qué-cuándo + vista admin
- `reports`: agregaciones + export CSV
- `approval-flows`: flujos configurables por empresa

### Modified Capabilities
None — no hay specs existentes en `openspec/specs/`.

## Approach

- **Mock** (`mock-server/index.js`): arrays nuevos (slaConfigs, notificaciones, adjuntos, auditoria, aprobacionFlujos), campo `resuelto_en` en sucesos, helpers de vencimiento, ~15 endpoints; `empresa_id` siempre del JWT.
- **Frontend**: features `sla/`, `notificaciones/`, `reportes/`, `auditoria/` con patrón existente (List/FormModal/DetalleModal/Badges + api + page + ruta + Sidebar); `Adjuntos` como componente en DetalleModals; flujos como tab en AdminPage; campanita en AppLayout.
- **Design system**: reuso de tokens, sin nuevos:

| Módulo | Token |
|---|---|
| SLA | accent (ámbar — urgencia/vencimientos) |
| Notificaciones | info (azul — campanita) |
| Reportes | success (verde — síntesis) |
| Auditoría | violet (sistema/registro) |
| Adjuntos / flujos | color del módulo anfitrión |

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `mock-server/index.js` | Modified | +400-700 líneas: arrays, endpoints, helpers |
| `frontend-ssa/src/features/{sla,notificaciones,reportes,auditoria}/` | New | ~20-25 archivos |
| `frontend-ssa/src/components/Adjuntos/` | New | usado en DetalleModals |
| `frontend-ssa/src/{App,Sidebar,AdminPage,api/*,axiosClient}` | Modified | rutas, nav, tab flujos, APIs |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Flujos configurables: reemplaza state machine + autorización | High | Diseño previo; slice dedicado |
| SLA depende de `resuelto_en` (campo nuevo) | Med | Backfill en transición a resuelto |
| Mock single-file crece | Med | Helpers + secciones; refactor si >1000 líneas |
| Sin test runner | Med | Build como verificación; slices pequeños |

## Rollback Plan

Quitar rutas, items de Sidebar y endpoints nuevos. Los endpoints existentes no cambian de contrato; `resuelto_en` es aditivo. Sin migración destructiva: se revierte por feature, no todo junto.

## Dependencies

- Ninguna nueva: CSV vía Blob client-side; base64 vía `express.json()` existente.

## Success Criteria

- [ ] Admin configura SLA y ve `en_plazo`/`por_vencer`/`vencido` en las listas
- [ ] Campanita refleja eventos y permite marcar leídas
- [ ] Adjuntos suben y descargan en memoria sin pérdida de entidad
- [ ] Auditoría registra operaciones clave con quién-qué-cuándo
- [ ] Reportes exportan CSV correcto por período
- [ ] Solicitudes siguen el flujo configurado por empresa, no el fijo
- [ ] `npm run build` pasa en frontend-ssa