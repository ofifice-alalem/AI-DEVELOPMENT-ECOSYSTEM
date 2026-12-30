# API_CONTRACT.md — API Contract *(Optional)*

Use this file **only** when the frontend and backend are decoupled or external clients consume endpoints. If tightly coupled (e.g., server-rendered), set status to `NOT APPLICABLE`.

- **Status:** `NOT APPLICABLE` | `DRAFT` | `ACTIVE`
- **Base Path / Versioning:** `<e.g., /api/v1>`
- **Content Format:** `<e.g., JSON, UTF-8>`

## 1. Global Conventions

- **Authentication:** `<token/session header or cookie mechanism>`
- **Pagination:** `<request params (page, limit/cursor) and response metadata>`
- **Filtering & Sorting:** `<standard query parameter format>`
- **Date / Time Format:** `<e.g., ISO 8601 UTC>`
- **Standard Error Shape:**

```json
{
  "error": {
    "code": "<MACHINE_READABLE_CODE>",
    "message": "<safe human-readable message>",
    "details": {}
  }
}
```

## 2. Status Codes

| Code | Meaning |
|---|---|
| `200` / `201` / `204` | Success / Created / No Content |
| `400` / `422` | Bad request / Validation error |
| `401` / `403` | Unauthenticated / Unauthorized |
| `404` / `409` | Not found / Conflict |
| `429` | Rate limit exceeded |
| `500` | Internal server error (never expose stack traces) |

## 3. Endpoints

Group by resource or capability:

### `<Resource Name>`

| Method | Path | Auth / Role | Request Body / Query | Response | Error Cases |
|---|---|---|---|---|---|
| `GET` | `/<resource>` | `<role>` | `<params>` | `<summary>` | `<codes>` |
| `POST` | `/<resource>` | `<role>` | `<fields>` | `<summary>` | `<codes>` |
| `PATCH` | `/<resource>/:id` | `<role>` | `<fields>` | `<summary>` | `<codes>` |
| `DELETE` | `/<resource>/:id` | `<role>` | — | `<summary>` | `<codes>` |
