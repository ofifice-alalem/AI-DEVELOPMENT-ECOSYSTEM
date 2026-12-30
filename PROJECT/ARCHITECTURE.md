# ARCHITECTURE.md — Project Architecture

Project-specific structure and technical decisions. **Follow the native conventions of the chosen stack**—do not force an artificial folder layout.

## 1. High-Level Structure

Describe the real directory layout of the actual project repository:

```text
<project_root>/
├── <module_or_layer_1>/   # <responsibility>
├── <module_or_layer_2>/   # <responsibility>
└── <tests>/               # <responsibility>
```

## 2. Logical Layers & Responsibilities

| Layer / Boundary | Responsibility | Allowed Dependencies |
|---|---|---|
| Entry / Interface | `<routing, request validation, response formatting>` | `<domain/application layer>` |
| Domain / Business Logic | `<core rules, workflows, decisions>` | `<interfaces/contracts only>` |
| Data / Integrations | `<persistence, external services>` | `<storage/external clients>` |

## 3. Key Conventions

- **Naming:** `<files, classes, functions, routes, tables>`
- **Configuration & Secrets:** `<how environment variables and secrets are managed>`
- **Error Handling:** `<centralized error format and logging strategy>`
- **Authentication / Authorization:** `<mechanism and enforcement boundary>`
- **UI & Design System Integration:** `<how DESIGN_SYSTEM tokens and components are consumed>`

## 4. Architecture Decisions (ADR Log)

Record significant technical choices briefly so they are not re-debated in later phases:

| ID | Date | Decision | Reason / Trade-off | Status |
|---|---|---|---|---|
| `ADR-01` | `<YYYY-MM-DD>` | `<decision>` | `<why this option was chosen>` | `ACCEPTED` |
