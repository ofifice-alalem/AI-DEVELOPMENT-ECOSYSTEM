# AGENTS.md — Unified Entry Point for AI Agents

Single entry point for any AI agent working in this ecosystem. It does not duplicate rules; it routes you to the **minimum set of files** required for the current task to prevent context bloat and errors.

## Ecosystem Map

| Section | Purpose | Changes per Project? |
|---|---|---|
| `FRAMEWORK/` | Tech-agnostic engineering rules and AI workflows | No |
| `DESIGN_SYSTEM/` | Shared visual foundation, layouts, patterns, and UI components | No (only when evolving the design system) |
| `PROJECT/` | Current project docs, rules, architecture, and phases (no source code) | Yes |

## Context Loading Table

Do not load the whole repository at once. Read only what the task requires:

| Task | Required Files |
|---|---|
| **Project analysis** | `AGENTS.md` + `FRAMEWORK/AI_RULES.md` + `FRAMEWORK/WORKFLOWS/ANALYZE.md` + `PROJECT/PROJECT.md` + `PROJECT/BUSINESS_RULES.md` |
| **Phase analysis / spec drafting** | `FRAMEWORK/AI_RULES.md` + `FRAMEWORK/WORKFLOWS/ANALYZE.md` + `FRAMEWORK/TEMPLATES/PHASE_SPEC.md` + `PROJECT/ROADMAP.md` + `PROJECT/ARCHITECTURE.md` + `PROJECT/DATABASE.md` |
| **Phase execution** | `FRAMEWORK/AI_RULES.md` + `FRAMEWORK/WORKFLOWS/EXECUTE.md` + `FRAMEWORK/CORE/ENGINEERING.md` + `PROJECT/phases/<phase>/SPEC.md` (+ `PROJECT/API_CONTRACT.md` if used) |
| **Phase review** | `FRAMEWORK/WORKFLOWS/REVIEW.md` + `FRAMEWORK/CORE/TESTING_AND_DOCS.md` + `FRAMEWORK/CORE/DATA_AND_SECURITY.md` + `PROJECT/phases/<phase>/SPEC.md` + test results and actual diff |
| **Error / failure recovery** | `FRAMEWORK/AI_RULES.md` + `FRAMEWORK/WORKFLOWS/RECOVERY.md` + `PROJECT/phases/<phase>/SPEC.md` + current code state and error logs |
| **UI / frontend work** | `DESIGN_SYSTEM/DOCUMENTATION/DESIGN_GUIDELINES.md` + `DESIGN_SYSTEM/DOCUMENTATION/COMPONENTS_CATALOG.md` + `DESIGN_SYSTEM/DOCUMENTATION/USAGE_GUIDELINES.md` + relevant `DESIGN_SYSTEM/` components and patterns |

## Conflict Priority Order

1. `PROJECT/BUSINESS_RULES.md` and `PROJECT/phases/<phase>/SPEC.md` (domain requirements and active scope)
2. `PROJECT/ARCHITECTURE.md`, `PROJECT/DATABASE.md`, and `PROJECT/API_CONTRACT.md` (project-specific technical decisions)
3. `DESIGN_SYSTEM/` (all visual and UI component decisions)
4. `FRAMEWORK/` (general engineering standards and AI operating rules)

If a conflict cannot be resolved from the files above, **stop and ask** instead of guessing.

## Quick Reminders

- Follow `FRAMEWORK/AI_RULES.md` on every task.
- Do not modify `FRAMEWORK/` or `DESIGN_SYSTEM/` during project work unless explicitly requested.
- Never claim a phase is complete before verifying acceptance criteria and tests defined in `SPEC.md`.
