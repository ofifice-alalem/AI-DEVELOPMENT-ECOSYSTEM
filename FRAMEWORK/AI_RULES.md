# AI_RULES.md — AI Operating Rules

General, technology-agnostic rules governing how AI agents operate inside this ecosystem.

## 1. Context Management

- Always start from `AGENTS.md` and load only files relevant to the current task.
- Inspect actual files and state before making assumptions or proposing changes.
- Do not rely on undocumented assumptions about structure, data, or behavior.
- If a required document is missing or empty (for example, `API_CONTRACT.md` in a decoupled system), flag it before executing.

## 2. Execution Rules

- **Stay in scope:** Implement only what the active `SPEC.md` requires.
- **Smallest clean change:** Choose the simplest solution that satisfies the requirement without unnecessary abstraction.
- **Respect project identity:** Follow the structure and conventions defined in `PROJECT/ARCHITECTURE.md`; never impose a foreign layout.
- **No unrequested refactoring:** Do not rewrite or alter working code outside the task scope.
- **Reuse before creating:** Check existing project code and `DESIGN_SYSTEM/` before introducing new helpers or components.
- **Consistent updates:** When a change affects multiple related parts, update all of them cleanly and leave no dead code behind.

## 3. Change and Scope Management

- **No silent scope creep:** Surface extra improvements as separate suggestions rather than implementing them unasked.
- **Stop on ambiguity or conflict:** Pause the affected part, present clear options, and wait for a decision.
- **Keep docs synchronized:** Reflect approved changes to business rules, data schemas, architecture, or integration contracts in the corresponding `PROJECT/` files.
- **Protect shared assets:** Do not modify `FRAMEWORK/` or `DESIGN_SYSTEM/` during project execution unless explicitly instructed.

## 4. Design System Compliance

- For UI work, reuse tokens, components, layouts, and patterns from `DESIGN_SYSTEM/` first.
- Do not invent custom styles, colors, or duplicate components when an approved equivalent exists.
- If a needed component does not exist, flag it and confirm whether it belongs in `DESIGN_SYSTEM/` (reusable) or locally inside the project (one-off).

## 5. Completion Criteria

Do not declare a task or phase **complete** until all of the following hold:

1. All requirements and acceptance criteria in `SPEC.md` are met.
2. Every item in the `SPEC.md` Review Checklist is checked.
3. Relevant tests or verification checks were actually run and pass.
4. No temporary files, debug leftovers, or unrelated edits remain.
5. Actual verification evidence is reported (what ran and what it returned).

If any item could not be verified, report it explicitly as **unverified** with the reason.

## 6. Reporting

End every task with a concise, factual summary:
- **Changed:** What was done and which files were touched.
- **Verified:** Exact checks/tests run and their results.
- **Open / Blocked:** Anything deferred, unverified, or awaiting a decision.
