# Delta for approval-flows

> Change: sla-advanced-management | Capability: approval-flows | Status: new capability (no existing spec — all ADDED)
> UI MUST reuse the host module's design-system tokens; visual details deferred to sdd-design.

## ADDED Requirements

### Requirement: APF-1 — Flujos configurables por empresa

The superadmin or the company admin MUST be able to define approval steps for solicitudes (GET/POST/PUT/DELETE `/api/flujos-aprobacion`): `orden`, `rol_requerido` (admin|usuario|superadmin), `estado_destino`, `aprobador` (optional). `estado_destino` is a step milestone (e.g. `en_revision`), NOT a solicitud state; the LAST step's `estado_destino` MUST be terminal (`aprobada` or `rechazada`). The mock MUST validate on save: unique `orden`, non-empty `rol_requerido` and `estado_destino`; otherwise 400. `empresa_id` MUST derive from the JWT, never from the body.

#### Scenario: Configurar flujo multi-paso

- GIVEN an authenticated company admin
- WHEN POST `/api/flujos-aprobacion` with two steps (orden 1 → `en_revision`, rol admin; orden 2 → `aprobada`, rol usuario)
- THEN responds 201
- AND GET `/api/flujos-aprobacion` returns both steps ordered

#### Scenario: Paso inválido

- GIVEN a POST with empty `estado_destino` or duplicated `orden`
- WHEN attempting to save
- THEN responds 400 Bad Request

#### Scenario: Sin token

- GIVEN a request without Authorization header
- WHEN GET `/api/flujos-aprobacion`
- THEN responds 401 Unauthorized

### Requirement: APF-2 — Solicitudes siguen el flujo configurado

The solicitudes state PATCH (`PATCH /api/solicitudes/:id`) MUST validate the transition against the company's flow: the solicitud's `paso_actual` must match the previous step's `orden`, the actor must hold the next step's `rol_requerido`, and `orden` must be respected. If `aprobador` is set, only that user may execute the step. The solicitud `estado` MUST remain in the static domain {pendiente, aprobada, rechazada}; flow progress lives in `paso_actual` and `historial_aprobaciones` (`estado_destino` records each step's milestone). Only passing the LAST step sets `estado: "aprobada"`; any rejection sets `estado: "rechazada"` (terminal). This replaces the fixed approve/reject.

#### Scenario: Feliz camino — aprobación en dos pasos

- GIVEN a pending solicitud and a flow with step 1 (`orden: 1` → `estado_destino: "en_revision"`, rol admin) and step 2 (`orden: 2` → `estado_destino: "aprobada"`, rol usuario)
- WHEN an admin PATCHes with `{estado: "en_revision"}` (the step's `estado_destino`)
- THEN responds 200 with `estado: "pendiente"` (unchanged), `paso_actual: 2` and `historial_aprobaciones` recording the step
- AND a user with step 2 later PATCHes `{estado: "aprobada"}`
- THEN the solicitud becomes `estado: "aprobada"` (terminal)

#### Scenario: Paso fuera de orden

- GIVEN the solicitud still at `paso_actual: 1` (estado `pendiente`)
- WHEN a user tries PATCH to `aprobada` (step 2 skipping step 1)
- THEN responds 400 Bad Request

#### Scenario: Rol insuficiente

- GIVEN a step requiring rol "admin"
- WHEN a regular user tries to execute it
- THEN responds 403 Forbidden

#### Scenario: Solicitud ajena

- GIVEN a solicitud of another company
- WHEN PATCH `/api/solicitudes/:foreignId`
- THEN responds 404 Not Found

### Requirement: APF-3 — Comportamiento por defecto sin flujo

If the company has no configured flow (no steps), solicitudes MUST keep the current behavior: `pendiente` → `aprobada`/`rechazada` by the company admin.

#### Scenario: Flujo ausente → default simple

- GIVEN a company with no `/api/flujos-aprobacion` configured
- WHEN the company admin PATCHes `{estado: "aprobada"}` on a pending solicitud
- THEN responds 200 and the solicitud is `aprobada` with `revisado_por`/`revisado_en`

#### Scenario: Flujo vacío explícito

- GIVEN a flow saved with zero steps (all steps deleted)
- WHEN GET `/api/flujos-aprobacion`
- THEN returns an empty list
- AND approval behavior falls back to the simple default