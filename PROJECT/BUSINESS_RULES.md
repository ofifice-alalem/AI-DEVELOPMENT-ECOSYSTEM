# BUSINESS_RULES.md — Domain Rules and Invariants

Canonical source of truth for **what the business allows, forbids, and calculates**. Number every rule so phase specs and tests can reference it directly (e.g., `BR-01`).

## 1. Core Domain Concepts

| Term | Definition |
|---|---|
| `<term>` | `<clear, unambiguous definition>` |

## 2. Business Rules & Invariants

- **BR-01:** `<rule statement, condition, and expected behavior>`
- **BR-02:** `<rule statement, condition, and expected behavior>`

## 3. State Transitions & Workflows

Document valid lifecycle transitions for key entities (e.g., orders, approvals, accounts):

| Entity | From State | Action / Trigger | To State | Allowed Role | Conditions |
|---|---|---|---|---|---|
| `<entity>` | `<from>` | `<trigger>` | `<to>` | `<role>` | `<guard conditions>` |

## 4. Permissions & Ownership Rules

| Action / Resource | Allowed Roles | Ownership / Scope Constraint |
|---|---|---|
| `<action>` | `<roles>` | `<e.g., own records only / same organization>` |

## 5. Edge Cases & Policies

- **Duplicates:** `<how duplicate requests or records are handled>`
- **Deletion:** `<soft delete vs. hard delete vs. archive policy>`
- **Auditing / History:** `<what must be logged or kept immutable>`
- **Timezone / Currency / Rounding:** `<project standard>`
