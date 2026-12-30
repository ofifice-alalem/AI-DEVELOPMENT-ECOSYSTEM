# ROADMAP.md — Execution Roadmap

Single overview of all project phases, their dependencies, and current status.

## Status Legend

- `PENDING` — Not started
- `DRAFT` — Spec being drafted
- `APPROVED` — Spec approved and ready to execute
- `IN_PROGRESS` — Currently being implemented
- `IN_REVIEW` — Implemented, awaiting review/verification
- `DONE` — Verified and completed
- `BLOCKED` — Waiting on a dependency or decision

## Phases

| Phase | Folder | Objective | Depends On | Status |
|---|---|---|---|---|
| Phase 00 | `phases/phase_00_ui_foundation/` | `<base layout, DESIGN_SYSTEM wiring, navigation shell>` | — | `PENDING` |
| Phase 01 | `phases/phase_01_core/` | `<core domain entities, auth/permissions, primary workflows>` | `phase_00` | `PENDING` |
| Phase 02 | `phases/phase_02_feature_a/` | `<feature A scope>` | `phase_01` | `PENDING` |

## Change Log / Scope Notes

- `<YYYY-MM-DD>` — `<note any phase split, reorder, or scope adjustment>`
