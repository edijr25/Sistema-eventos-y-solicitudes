# Delta for audit-trail

> Change: sla-advanced-management | Capability: audit-trail | Status: new capability (no existing spec — all ADDED)
> UI MUST reuse existing design-system tokens (`violet`) for the audit view; visual details deferred to sdd-design.

## ADDED Requirements

### Requirement: AUD-1 — Registrar operaciones clave

The mock MUST record in the audit log (id, empresa_id, entidad_tipo, entidad_id, accion, detalle, actor_id, actor_nombre, fecha) the operations: create, edit, state change, comments, attachments and approval decisions on the three entities, plus configuration changes (SLA and approval flows). The log MUST be read-only (no modification/deletion endpoints).

#### Scenario: Creación auditada

- GIVEN an authenticated user
- WHEN POST `/api/sucesos` creates a suceso
- THEN GET `/api/auditoria` includes an entry with accion "crear", `entidad_tipo: "sucesos"` and the actor

#### Scenario: Comentario y adjunto auditados

- GIVEN a suceso of my company
- WHEN POST `/api/sucesos/:id/comentarios` and POST `/api/sucesos/:id/adjuntos`
- THEN the log records both operations with accion "comentario" and "adjunto"

### Requirement: AUD-2 — Acceso por rol

The company admin MUST only see their company's entries (GET `/api/auditoria`); the superadmin MUST see the global log (GET `/api/admin/auditoria`, existing `requireAdmin` pattern). A regular user MUST receive 403.

#### Scenario: Admin ve su empresa

- GIVEN entries of companies A and B
- WHEN an admin of A calls GET `/api/auditoria`
- THEN the response only contains entries with company A's `empresa_id`

#### Scenario: Superadmin ve todo

- GIVEN entries of companies A and B
- WHEN a superadmin calls GET `/api/admin/auditoria`
- THEN the response includes entries of both A and B

#### Scenario: Usuario común

- GIVEN an authenticated regular user
- WHEN GET `/api/auditoria`
- THEN responds 403 Forbidden

#### Scenario: Filtros por entidad y período

- GIVEN an audit log with several entries
- WHEN GET `/api/auditoria?entidad_tipo=sucesos&desde=2026-08-01&hasta=2026-08-16`
- THEN only entries matching both filters are returned