# ROADMAP.md — Execution Roadmap (`منظومة كفالة الأيتام`)

Single overview of all v1 execution phases, dependencies, and status. **No phase starts execution until its `SPEC.md` is explicitly marked `APPROVED`.**

## Status Legend

- `PENDING` — Not started
- `DRAFT` — Spec drafted, awaiting review/approval
- `APPROVED` — Spec approved and ready to execute
- `IN_PROGRESS` — Currently being implemented
- `IN_REVIEW` — Implemented, awaiting review/verification
- `DONE` — Verified and completed
- `BLOCKED` — Waiting on a dependency or policy decision

## Phases

| Phase | Folder | Objective | Tables Introduced | Depends On | Status |
|---|---|---|---|---|---|
| Phase 00 | `phases/phase_00_foundation/` | Laravel + Inertia.js + React bootstrap, MIRAGE UI shell, session auth, RBAC, audit logs, settings | `roles`, `users`, `payment_methods`, `audit_logs`, `system_settings` | — | `DRAFT` |
| Phase 01 | `phases/phase_01_families_orphans/` | Families, independent orphans, historical guardians, rich search, benefit termination | `families`, `orphans`, `guardians` | `phase_00` | `DRAFT` |
| Phase 02 | `phases/phase_02_sponsors_sponsorships/` | Sponsors, age brackets, effective-dated rates, sponsorships, overlap guards, age alerts | `age_brackets`, `sponsorship_rates`, `sponsorship_rate_items`, `sponsors`, `sponsorships`, `alerts` | `phase_01` | `DRAFT` |
| Phase 03 | `phases/phase_03_collections_receipts/` | Multi-orphan/multi-month collection receipts, duplicate-month guard, printing, reversals | `receipts`, `receipt_items`, `treasury_transactions` (inflows) | `phase_02` | `DRAFT` |
| Phase 04 | `phases/phase_04_entitlements_disbursements/` | 3-metric separation, guardian payouts, printable signature/thumbprint receipt, private attachments, reversals | `disbursements`, `disbursement_items`, `attachments` | `phase_03` | `DRAFT` |
| Phase 05 | `phases/phase_05_expenses_treasury/` | Expense categories, monthly allocations, aggregate expenses/salaries, overruns, surplus & treasury isolation | `expense_categories`, `expense_category_allocations`, `association_expenses` | `phase_03` | `DRAFT` |
| Phase 06 | `phases/phase_06_in_kind_aid/` | In-kind aid types & disbursement records linked to families/orphans (no inventory) | `in_kind_aid_types`, `in_kind_aid_disbursements` | `phase_01` | `DRAFT` |
| Phase 07 | `phases/phase_07_dashboards_reports/` | Executive monthly dashboard, sponsor/orphan/collection/expense/aid reports, PDF/Excel exports | — (read/report layer) | `phase_04`, `phase_05`, `phase_06` | `DRAFT` |

> **Dependency Note:** `phase_04` (disbursements) and `phase_05` (association expenses) may run in parallel after `phase_03`, because they operate on isolated `fund_bucket` streams. Consolidated treasury reconciliation reports are finalized in `phase_07` once both phases are `DONE`.

## Change Log

- `2026-12-30` — Initial v1 roadmap created from `الوثيقة_المرجعية_الشاملة_منظومة_كفالة_الأيتام.md`.
