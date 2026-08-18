# Delta for reports

> Change: sla-advanced-management | Capability: reports | Status: new capability (no existing spec — all ADDED)
> UI MUST reuse existing design-system tokens (`success`, verde) for reports; visual details deferred to sdd-design.

## ADDED Requirements

### Requirement: REP-1 — Agregaciones por empresa

The mock MUST expose GET `/api/reportes/agregaciones?entidad_tipo=&estado=&desde=&hasta=` returning counts by estado (and by `sla_estado` where applicable), always scoped to the JWT's company. The superadmin uses the existing admin pattern (GET `/api/admin/reportes/agregaciones`) for global data.

#### Scenario: Feliz camino — conteos por estado

- GIVEN 5 sucesos of my company (2 abiertos, 3 resueltos) within the period
- WHEN GET `/api/reportes/agregaciones?entidad_tipo=sucesos&desde=2026-08-01&hasta=2026-08-16`
- THEN the response includes `abiertos: 2`, `resueltos: 3` and total 5

#### Scenario: Sin datos en el período

- GIVEN a company with no sucesos in August
- WHEN GET `/api/reportes/agregaciones?entidad_tipo=sucesos&desde=2026-08-01&hasta=2026-08-16`
- THEN the response returns zero counts without error

#### Scenario: Aislamiento multi-tenant

- GIVEN sucesos in companies A and B
- WHEN a user of A queries aggregations
- THEN the counts only reflect A's data

#### Scenario: Sin token

- GIVEN a request without Authorization header
- WHEN GET `/api/reportes/agregaciones`
- THEN responds 401 Unauthorized

### Requirement: REP-2 — Export CSV client-side

The frontend MUST export the report to CSV using a client-side Blob (no backend), with headers and a separator readable in Excel/Sheets. With empty data it MUST still generate a valid CSV with headers only.

#### Scenario: Export con datos

- GIVEN a report with counts by estado
- WHEN the user presses "Exportar CSV"
- THEN a .csv file is downloaded with headers and one row per estado

#### Scenario: Export sin datos

- GIVEN an empty report (all zero)
- WHEN the user presses "Exportar CSV"
- THEN a valid CSV is downloaded with headers and no data rows