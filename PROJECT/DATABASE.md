# DATABASE.md — Data Schema and Rules

Canonical reference for the project's data model, relationships, constraints, and migration notes.

## 1. Storage Standards

- **Engine / Store:** `<primary store>`
- **Primary Key Strategy:** `<e.g., auto-increment / UUID / ULID>`
- **Timestamps:** `<UTC standard, created/updated/deleted fields>`
- **Soft Deletes / Archiving:** `<policy>`
- **Money & Precision:** `<exact decimal or integer minor units>`

## 2. Entities & Tables

Repeat this block for each core entity:

### `<entity_name>`

- **Purpose:** `<what this entity represents>`
- **Key Fields:**
  | Field | Type | Nullable | Default | Constraints / Notes |
  |---|---|---|---|---|
  | `id` | `<type>` | `NO` | `<default>` | `PK` |
  | `<field>` | `<type>` | `YES/NO` | `<default>` | `<UNIQUE / FK / CHECK / index>` |
- **Indexes:** `<composite or lookup indexes>`

## 3. Relationships

| From | Relation | To | On Delete Behavior | Notes |
|---|---|---|---|---|
| `<entity_a>` | `1:N` / `1:1` / `N:M` | `<entity_b>` | `<RESTRICT / CASCADE / SET NULL>` | `<notes>` |

## 4. Integrity & Migration Notes

- **Critical invariants enforced at DB level:** `<uniqueness, foreign keys, check constraints>`
- **Seed / reference data:** `<required lookup or initial data>`
- **Sensitive columns:** `<fields requiring hashing, encryption, or restricted access>`
