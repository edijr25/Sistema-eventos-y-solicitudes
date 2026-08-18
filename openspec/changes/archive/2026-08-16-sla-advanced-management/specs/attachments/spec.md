# Delta for attachments

> Change: sla-advanced-management | Capability: attachments | Status: new capability (no existing spec — all ADDED)
> UI MUST reuse the host module's design-system tokens; visual details deferred to sdd-design.

## ADDED Requirements

### Requirement: ATT-1 — Subir adjunto (simulado, base64)

The mock MUST accept in-memory attachments via POST `/api/{sucesos|solicitudes|proyectos}/:id/adjuntos` with `{nombre, tipo, tamaño, base64}`. `nombre`, `tipo` and `base64` MUST be required and non-empty; `tamaño` MUST match the decoded base64 length. The attachment MUST be linked to the entity and to the JWT's company.

#### Scenario: Feliz camino — adjunto a un suceso

- GIVEN a suceso of my company and a valid base64 file
- WHEN POST `/api/sucesos/:id/adjuntos` with `{nombre: "informe.pdf", tipo: "application/pdf", tamaño: 1234, base64: "..."}`
- THEN responds 201 with the attachment
- AND GET `/api/sucesos/:id/adjuntos` includes it

#### Scenario: Adjunto vacío

- GIVEN a request with `base64: ""` or missing `nombre`
- WHEN POST `/api/sucesos/:id/adjuntos`
- THEN responds 400 Bad Request

#### Scenario: Entidad ajena

- GIVEN a suceso of another company
- WHEN POST `/api/sucesos/:foreignId/adjuntos`
- THEN responds 404 Not Found

#### Scenario: Sin token

- GIVEN a request without Authorization header
- WHEN POST `/api/sucesos/:id/adjuntos`
- THEN responds 401 Unauthorized

### Requirement: ATT-2 — Listar y descargar adjunto

The frontend MUST be able to list an entity's attachments (GET `/api/{entidad}/:id/adjuntos`) and download them (GET `/api/adjuntos/:adjuntoId/descargar`), building the Blob client-side from the returned base64. Only authenticated users of the same company.

#### Scenario: Descarga de adjunto propio

- GIVEN an attachment of a suceso of my company
- WHEN GET `/api/adjuntos/:id/descargar`
- THEN responds 200 with nombre, tipo and base64
- AND the frontend builds the Blob and triggers the download

#### Scenario: Adjunto de otra empresa

- GIVEN an attachment linked to an entity of company B
- WHEN a user of A calls GET `/api/adjuntos/:foreignId/descargar`
- THEN responds 404 Not Found