# Delta for notifications

> Change: sla-advanced-management | Capability: notifications | Status: new capability (no existing spec — all ADDED)
> UI MUST reuse existing design-system tokens (`info`, azul) for the bell and list; visual details deferred to sdd-design.

## ADDED Requirements

### Requirement: NOT-1 — Registrar eventos de notificación

The mock MUST register notifications (empresa_id, tipo, entidad_tipo, entidad_id, mensaje, `leida: false`, fecha) on: state transitions of sucesos/solicitudes/proyectos, SLA vencimientos (when an entity is observed with `sla_estado: "vencido"`, once per vencimiento occurrence), and approval decisions (see approval-flows). No real delivery — registration only.

#### Scenario: Transición de estado genera notificación

- GIVEN an open suceso of my company
- WHEN PATCH `/api/sucesos/:id` with `{estado: "en_proceso"}`
- THEN GET `/api/notificaciones` includes a notification with `entidad_tipo: "sucesos"` and `leida: false`

#### Scenario: Vencimiento registrado una sola vez

- GIVEN a suceso with `sla_estado: "vencido"`
- WHEN GET `/api/sucesos` (observation)
- THEN GET `/api/notificaciones` includes a vencimiento notification
- AND repeating the observation does NOT duplicate it

### Requirement: NOT-2 — Campanita y listado

The frontend MUST show a bell with an unread badge and a list reachable from it. GET `/api/notificaciones` MUST return only notifications of the JWT's company, ordered by date descending, with unread count.

#### Scenario: Badge con no leídas

- GIVEN 3 notifications, 2 unread, of my company
- WHEN the bell fetches the summary
- THEN the badge shows "2"

#### Scenario: Listado solo de mi empresa

- GIVEN notifications of companies A and B
- WHEN a user of A calls GET `/api/notificaciones`
- THEN the response only contains notifications of A

#### Scenario: Sin token

- GIVEN a request without Authorization header
- WHEN GET `/api/notificaciones`
- THEN responds 401 Unauthorized

### Requirement: NOT-3 — Marcar leída

A user MUST be able to mark one notification as read (PATCH `/api/notificaciones/:id`) or all (PATCH `/api/notificaciones`). Access to a foreign company's notification MUST respond 404.

#### Scenario: Marcar una como leída

- GIVEN an unread notification of my company
- WHEN PATCH `/api/notificaciones/:id`
- THEN the notification becomes `leida: true`
- AND the unread count decreases

#### Scenario: Notificación ajena

- GIVEN a notification of another company
- WHEN PATCH `/api/notificaciones/:foreignId`
- THEN responds 404 Not Found