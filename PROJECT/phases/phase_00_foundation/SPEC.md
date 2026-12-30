# SPEC.md — Phase 00: Foundation, Auth, RBAC & UI Shell

- **Phase:** `phase_00_foundation`
- **Status:** `DRAFT`
- **Owner / Reviewer:** `<assign>`

## 1. Goal & Scope

- **Goal:** Establish the unified Laravel + Inertia.js + React skeleton integrated with the MIRAGE `DESIGN_SYSTEM`, including session authentication, role/permission enforcement, audit logging, payment methods, and configurable settings.
- **In Scope:**
  - Laravel + Inertia.js + React setup with `HandleInertiaRequests` sharing user, permissions, and flash notifications.
  - Session authentication (`login`, `logout`) with CSRF protection and rate limiting.
  - React shell integrated with `DESIGN_SYSTEM/PACKAGES/REACT/` (`AppLayout`, `Sidebar`, `Header`, `Avatar`, `DropdownMenu`, light/dark theme).
  - Core migrations & seeders: `roles`, `users`, `payment_methods`, `audit_logs`, `system_settings`.
  - Centralized `AuditLogger` helper.
  - Admin Inertia pages for users, roles, payment methods, settings, and audit logs.
- **Out of Scope:** Families, orphans, sponsors, financial receipts, disbursements, expenses, and reports.

## 2. Requirements

- **R1:** Authenticated users log in via rate-limited session login and receive role/permission metadata via shared Inertia props.
- **R2:** Every protected route enforces server-side RBAC (`BR-26`).
- **R3:** Sensitive admin actions (user/role/setting changes) write immutable `audit_logs` records (`BR-25`).
- **R4:** Form validation errors and flash feedback map cleanly to Inertia `useForm` and MIRAGE `ToastContainer`.
- **R5:** Frontend shell uses MIRAGE components and tokens exclusively (zero raw hex colors or custom duplicated primitives).

## 3. Dependencies & Prerequisites

- **Prior phases required:** None.
- **Docs required:** `PROJECT.md`, `ARCHITECTURE.md`, `DATABASE.md` (tables 1–3, 23–24), `DESIGN_SYSTEM/DOCUMENTATION/`.

## 4. Expected Files & Change Boundaries

- **Allowed to modify:**
  - `app/`, `database/`, `routes/web.php` — session auth, RBAC, seeders, migrations (1–3, 23–24), `HandleInertiaRequests`, `AuditLogger`.
  - `resources/js/`, `resources/css/` — app shell, auth pages, admin Inertia pages, MIRAGE CSS import.
- **Do Not Modify:**
  - Shared `FRAMEWORK/` or `DESIGN_SYSTEM/` assets.

## 5. Data, Security, and Contract Impact

- **Data / Schema:** Create `roles`, `users`, `payment_methods`, `audit_logs`, `system_settings`.
- **Security:** Hash passwords securely; rate-limit login; deny-by-default middleware; never leak stack traces or secrets; exclude passwords/tokens from `audit_logs`.
- **Routes:** Auth (`/login`, `/logout`), `/users`, `/roles`, `/settings`, `/audit-logs`.
- **UI Reuse:** `AppLayout`, `Sidebar`, `Header`, `Avatar`, `DropdownMenu`, `DataTable`, `Pagination`, `FormField`, `Input`, `Select`, `Button`, `Dialog`, `Alert`, `ToastContainer`.

## 6. Acceptance Criteria

- [ ] **AC1 (R1):** Valid login creates session and shares user + permissions via Inertia props; invalid login returns validation error; repeated failures trigger `429`.
- [ ] **AC2 (R2):** Non-admin user receives `403` on `/users`, `/roles`, `/settings`, and `/audit-logs`.
- [ ] **AC3 (R3):** Updating a user role or system setting creates an immutable `audit_logs` row with user, action, old/new values (no secrets).
- [ ] **AC4 (R4):** Validation errors and flash messages render cleanly via Inertia `useForm` and MIRAGE `ToastContainer`.
- [ ] **AC5 (R5):** Frontend builds cleanly and renders in both Light and Dark modes using MIRAGE tokens.

## 7. Required Tests & Verification

- **Feature tests:** Login/logout/me, rate limiting, `403` unauthorized role checks, `audit_logs` written on admin updates.
- **Frontend build check:** Type check + production build passes with zero errors.

## 8. Review Checklist

- [ ] All requirements (`R1`–`R5`) and acceptance criteria (`AC1`–`AC5`) verified.
- [ ] Zero secrets committed; `.env.example` clean.
- [ ] No out-of-scope edits or changes to shared `FRAMEWORK/` / `DESIGN_SYSTEM/`.
- [ ] Actual diff inspected and verification evidence logged below.

## 9. Completion Conditions

Phase may be marked `DONE` only when all criteria and checklist items are verified with zero open `Critical`/`Major` findings.

## 10. Verification Log

- **Checks run:** `<pending>`
- **Verdict:** `<pending>`
- **Notes / Open items:** `<pending>`
