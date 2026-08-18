# Delta for sla-management

> Change: sla-advanced-management | Capability: sla-management | Status: new capability (no existing spec — all ADDED)
> UI MUST reuse existing design-system tokens (`accent`, ámbar) for SLA states; visual details deferred to sdd-design.

## ADDED Requirements

### Requirement: SLA-1 — Configurar plazos SLA por empresa

The company admin MUST be able to define, per entity type (`sucesos`, `solicitudes`, `proyectos`), the `horas_respuesta` and `horas_resolucion` for their company (GET/POST/PUT/DELETE `/api/sla-config`). `empresa_id` MUST derive from the JWT, never from the body. Regular users MUST NOT modify the configuration.

#### Scenario: Feliz camino — admin define SLA de sucesos

- GIVEN an authenticated company admin with a JWT of their company
- WHEN PUT `/api/sla-config` with `{entidad_tipo: "sucesos", horas_respuesta: 24, horas_resolucion: 72}`
- THEN the 200 response includes the saved config with `empresa_id` from the JWT
- AND GET `/api/sla-config` returns `horas_respuesta: 24`

#### Scenario: Usuario común intenta configurar

- GIVEN an authenticated regular user
- WHEN PUT `/api/sla-config`
- THEN responds 403 Forbidden

#### Scenario: Sin token

- GIVEN a request without Authorization header
- WHEN GET `/api/sla-config`
- THEN responds 401 Unauthorized

### Requirement: SLA-2 — Calcular vencimientos y estado SLA

The mock MUST compute, for each entity with a configured SLA: `sla_vencimiento_respuesta` (fecha + horas_respuesta), `sla_vencimiento_resolucion` (fecha + horas_resolucion) and `sla_estado` ∈ {en_plazo, por_vencer, vencido}. `sla_estado` MUST be `vencido` when an open entity passed the response deadline, or when resolved after the resolution deadline; `por_vencer` when ≤ 25% of the response window remains; otherwise `en_plazo`. Transition to `resuelto` MUST record `resuelto_en`.

#### Scenario: Suceso dentro de plazo

- GIVEN a suceso with SLA 24h/72h created 2 hours ago, state `abierto`
- WHEN GET `/api/sucesos`
- THEN the list includes `sla_estado: "en_plazo"` and `sla_vencimiento_respuesta` = fecha + 24h

#### Scenario: Suceso vencido por resolución tardía

- GIVEN a suceso resolved with `resuelto_en` > fecha + 72h
- WHEN GET `/api/sucesos/:id`
- THEN `sla_estado` is `vencido` and `resuelto_en` is present

#### Scenario: Suceso por vencer

- GIVEN a suceso created 20 hours ago with a 24h response deadline
- WHEN GET `/api/sucesos`
- THEN `sla_estado` is `por_vencer`

#### Scenario: Entidad sin SLA configurado

- GIVEN a company with no SLA config for `proyectos`
- WHEN GET `/api/proyectos`
- THEN projects do not include SLA fields (or `sla_estado: null`)

### Requirement: SLA-3 — Aislamiento multi-tenant del SLA

SLA fields and config of one company MUST NOT be visible to users of another company; access to foreign config MUST respond 404.

#### Scenario: Config de otra empresa

- GIVEN an authenticated admin of company B
- WHEN attempting to access company A's SLA config
- THEN responds 404 Not Found (does not reveal existence)