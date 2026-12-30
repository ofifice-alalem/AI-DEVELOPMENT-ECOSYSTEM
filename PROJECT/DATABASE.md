# DATABASE.md — Complete Database Schema (Topological FK Order)

## Design Philosophy

Relational transactional schema (MySQL / MariaDB InnoDB) designed for the Orphan Sponsorship System with:
- **Strict topological ordering:** Every referenced table (`PK`) appears **before** any table containing a foreign key (`FK`) to it.
- **Complete history & zero silent deletes:** Financial records, sponsorships, guardians, and profiles are never hard-deleted; corrections use explicit reversal links.
- **Hard financial separation:** Distinct tracking of **Due**, **Collected**, **Disbursed**, **Orphan-Restricted Balance**, and **Association-Available Balance**.
- **Exact precision:** All currency columns use `DECIMAL(12, 2)`; financial periods use explicit `(billing_year, billing_month)` integers.
- **No individual HR/payroll:** Salaries are tracked strictly as aggregate payments under `expense_categories` / `association_expenses`.

---

## Table Count: 24 Tables (Zero Forward FK References)

```text
 1. roles
 2. users
 3. payment_methods
 4. age_brackets
 5. sponsorship_rates
 6. expense_categories
 7. expense_category_allocations
 8. in_kind_aid_types
 9. families
10. orphans
11. guardians
12. sponsors
13. sponsorships
14. receipts
15. receipt_items
16. disbursements
17. disbursement_items
18. association_expenses
19. treasury_transactions
20. in_kind_aid_disbursements
21. alerts
22. attachments
23. audit_logs
24. system_settings
```

---

## Tables in Detail

---

### 1. `roles`

**Purpose:** Defines system roles and their permission sets for granular server-side RBAC.

| Field | Type | Constraints | Description |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | Unique role ID |
| `code` | `VARCHAR(60)` | UNIQUE, NOT NULL | Machine-readable role key (`system_admin`, `cashier`, etc.) |
| `name` | `VARCHAR(120)` | NOT NULL | Display name |
| `description` | `VARCHAR(255)` | NULLABLE | Role responsibility summary |
| `permissions` | `JSON` | NOT NULL | List of allowed permission keys (`view`, `create`, `update`, `approve`, `reverse`, `print`, `export`) |
| `is_system` | `BOOLEAN` | DEFAULT `false` | Protected system role flag |
| `created_at` | `TIMESTAMP` | — | Created timestamp |
| `updated_at` | `TIMESTAMP` | — | Updated timestamp |

**Constraints:** `UNIQUE (code)`

---

### 2. `users`

**Purpose:** Staff and administrator accounts used to authenticate and attribute every operation.

| Field | Type | Constraints | Description |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | Unique user ID |
| `role_id` | `BIGINT UNSIGNED` | FK → `roles.id`, RESTRICT | Assigned role |
| `name` | `VARCHAR(255)` | NOT NULL | Full name |
| `username` | `VARCHAR(100)` | UNIQUE, NULLABLE | Optional login handle |
| `email` | `VARCHAR(255)` | UNIQUE, NOT NULL | Email address |
| `password` | `VARCHAR(255)` | NOT NULL | Hashed password |
| `phone` | `VARCHAR(30)` | NULLABLE | Contact phone |
| `is_active` | `BOOLEAN` | DEFAULT `true` | Account active status |
| `last_login_at` | `TIMESTAMP` | NULLABLE | Last successful login |
| `remember_token` | `VARCHAR(100)` | NULLABLE | Session remember token |
| `created_at` | `TIMESTAMP` | — | Created timestamp |
| `updated_at` | `TIMESTAMP` | — | Updated timestamp |

**Indexes:** `INDEX (role_id)`, `INDEX (is_active)`, `UNIQUE (email)`, `UNIQUE (username)`

---

### 3. `payment_methods`

**Purpose:** Configurable payment methods for collections, disbursements, and association expenses.

| Field | Type | Constraints | Description |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | Unique payment method ID |
| `name` | `VARCHAR(80)` | UNIQUE, NOT NULL | Method label (e.g., Cash, Bank Transfer, Cheque) |
| `is_active` | `BOOLEAN` | DEFAULT `true` | Whether selectable for new transactions |
| `created_at` | `TIMESTAMP` | — | Created timestamp |
| `updated_at` | `TIMESTAMP` | — | Updated timestamp |

**Constraints:** `UNIQUE (name)`

---

### 4. `age_brackets`

**Purpose:** Configurable age tiers that drive monthly sponsorship values and end-of-sponsorship rules.

| Field | Type | Constraints | Description |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | Unique bracket ID |
| `name` | `VARCHAR(100)` | NOT NULL | Bracket label (e.g., `0-6`, `6-12`, `12-18`) |
| `min_age_years` | `TINYINT UNSIGNED` | NOT NULL | Inclusive minimum age |
| `max_age_years` | `TINYINT UNSIGNED` | NULLABLE | Exclusive/upper age bound (`NULL` = no upper cap) |
| `gender_scope` | `ENUM` | DEFAULT `'all'` | `'all'`, `'male'`, `'female'` |
| `ends_sponsorship_at_max` | `BOOLEAN` | DEFAULT `false` | Auto-flag sponsorship end on reaching `max_age_years` |
| `alert_months_before` | `TINYINT UNSIGNED` | DEFAULT `3` | Lead time for transition/end alerts |
| `is_active` | `BOOLEAN` | DEFAULT `true` | Active bracket flag |
| `created_at` | `TIMESTAMP` | — | Created timestamp |
| `updated_at` | `TIMESTAMP` | — | Updated timestamp |

**Rules:** Examples (`0-6 = 120`, `6-12 = 145`, `12-18 = 165`) are configurable; boys default to ending at 18 while girls may continue per policy.

---

### 5. `sponsorship_rates`

**Purpose:** Effective-dated sponsorship values and allocation split (orphan net share vs. association categories) per age bracket. Preserves full rate history.

| Field | Type | Constraints | Description |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | Unique rate version ID |
| `age_bracket_id` | `BIGINT UNSIGNED` | FK → `age_brackets.id`, RESTRICT | Linked age bracket |
| `total_amount` | `DECIMAL(12,2)` | NOT NULL | Monthly sponsorship amount paid by sponsor |
| `orphan_share` | `DECIMAL(12,2)` | NOT NULL | Net monthly amount restricted to the orphan |
| `association_share` | `DECIMAL(12,2)` | NOT NULL | Monthly amount allocated to association categories |
| `allocation_details` | `JSON` | NULLABLE | Optional breakdown snapshot (e.g., rent: 10, salaries: 10) |
| `effective_from` | `DATE` | NOT NULL | Start date of this rate |
| `effective_to` | `DATE` | NULLABLE | End date (`NULL` = currently active) |
| `approved_by` | `BIGINT UNSIGNED` | FK → `users.id`, RESTRICT | Approving user |
| `notes` | `TEXT` | NULLABLE | Approval or policy notes |
| `created_at` | `TIMESTAMP` | — | Created timestamp |

**Invariant:** `total_amount = orphan_share + association_share`.
**Indexes:** `INDEX (age_bracket_id, effective_from, effective_to)`

---

### 6. `expense_categories`

**Purpose:** Configurable association financial categories (rent, aggregate salaries, utilities, maintenance, etc.).

| Field | Type | Constraints | Description |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | Unique category ID |
| `code` | `VARCHAR(60)` | UNIQUE, NOT NULL | Machine-readable key (e.g., `rent`, `aggregate_salaries`) |
| `name` | `VARCHAR(120)` | NOT NULL | Display name |
| `description` | `VARCHAR(255)` | NULLABLE | Purpose description |
| `is_aggregate_salary` | `BOOLEAN` | DEFAULT `false` | Marks the aggregate salaries bucket (no individual employee tracking) |
| `is_active` | `BOOLEAN` | DEFAULT `true` | Active category flag |
| `created_at` | `TIMESTAMP` | — | Created timestamp |
| `updated_at` | `TIMESTAMP` | — | Updated timestamp |

**Constraints:** `UNIQUE (code)`

---

### 7. `expense_category_allocations`

**Purpose:** Effective-dated monthly planned budget (`مخصص`) for each association expense category. Changing an allocation never alters past months.

| Field | Type | Constraints | Description |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | Unique allocation ID |
| `expense_category_id` | `BIGINT UNSIGNED` | FK → `expense_categories.id`, RESTRICT | Target category |
| `monthly_amount` | `DECIMAL(12,2)` | NOT NULL | Planned monthly allocation |
| `effective_from` | `DATE` | NOT NULL | Effective start date |
| `effective_to` | `DATE` | NULLABLE | Effective end date (`NULL` = active) |
| `approved_by` | `BIGINT UNSIGNED` | FK → `users.id`, RESTRICT | Approving user |
| `notes` | `TEXT` | NULLABLE | Reason / decision note |
| `created_at` | `TIMESTAMP` | — | Created timestamp |

**Indexes:** `INDEX (expense_category_id, effective_from, effective_to)`

---

### 8. `in_kind_aid_types`

**Purpose:** Reference catalog of non-cash aid types (blankets, rice, flour, clothing, etc.).

| Field | Type | Constraints | Description |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | Unique aid type ID |
| `name` | `VARCHAR(120)` | UNIQUE, NOT NULL | Aid type name |
| `unit` | `VARCHAR(40)` | NOT NULL | Measurement unit (piece, bag, box, etc.) |
| `is_active` | `BOOLEAN` | DEFAULT `true` | Active flag |
| `created_at` | `TIMESTAMP` | — | Created timestamp |
| `updated_at` | `TIMESTAMP` | — | Updated timestamp |

**Constraints:** `UNIQUE (name)`

---

### 9. `families`

**Purpose:** Shared household profile grouping siblings under one family while keeping every child an independent orphan record.

| Field | Type | Constraints | Description |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | Unique family ID |
| `family_code` | `VARCHAR(40)` | UNIQUE, NOT NULL | Permanent internal family code |
| `family_name` | `VARCHAR(255)` | NOT NULL | Family display name |
| `deceased_father_name` | `VARCHAR(255)` | NULLABLE | Father's name (key search field) |
| `father_death_date` | `DATE` | NULLABLE | Date of death if known |
| `mother_name` | `VARCHAR(255)` | NULLABLE | Mother's name |
| `mother_status` | `VARCHAR(80)` | NULLABLE | Mother status (alive, deceased, remarried, etc.) |
| `primary_phone` | `VARCHAR(30)` | NULLABLE | Primary household phone |
| `secondary_phone` | `VARCHAR(30)` | NULLABLE | Backup phone |
| `area` | `VARCHAR(120)` | NULLABLE | District / area |
| `address` | `TEXT` | NULLABLE | Detailed address |
| `status` | `ENUM` | DEFAULT `'active'` | `'active'`, `'benefit_ended'` |
| `benefit_ended_at` | `DATE` | NULLABLE | Date family benefit ended |
| `benefit_end_reason` | `TEXT` | NULLABLE | Reason for ending benefit |
| `notes` | `TEXT` | NULLABLE | Administrative/social notes (permission-gated) |
| `created_at` | `TIMESTAMP` | — | Created timestamp |
| `updated_at` | `TIMESTAMP` | — | Updated timestamp |

**Indexes:** `INDEX (family_name)`, `INDEX (deceased_father_name)`, `INDEX (primary_phone)`, `INDEX (area)`, `INDEX (status)`

---

### 10. `orphans`

**Purpose:** Independent beneficiary profile with a permanent unique code that never changes regardless of sponsor or guardian changes.

| Field | Type | Constraints | Description |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | Internal PK |
| `orphan_code` | `VARCHAR(40)` | UNIQUE, NOT NULL | Permanent immutable orphan identifier |
| `family_id` | `BIGINT UNSIGNED` | FK → `families.id`, RESTRICT | Linked family record |
| `current_age_bracket_id` | `BIGINT UNSIGNED` | FK → `age_brackets.id`, RESTRICT, NULLABLE | Cached current age bracket |
| `full_name` | `VARCHAR(255)` | NOT NULL | Child's full name |
| `gender` | `ENUM` | NOT NULL | `'male'`, `'female'` |
| `birth_date` | `DATE` | NOT NULL | Date of birth (drives age bracket & alerts) |
| `benefit_status` | `ENUM` | DEFAULT `'active'` | `'active'`, `'paused'`, `'terminated'` |
| `benefit_start_date` | `DATE` | NOT NULL | Date association support began |
| `benefit_end_date` | `DATE` | NULLABLE | Date support ended/terminated |
| `benefit_end_reason` | `TEXT` | NULLABLE | Reason for termination |
| `sponsorship_status` | `ENUM` | DEFAULT `'unsponsored'` | Cached: `'sponsored'`, `'unsponsored'`, `'paused'`, `'ended'` |
| `exception_notes` | `TEXT` | NULLABLE | Documented policy exception (e.g., continuing past 18) |
| `notes` | `TEXT` | NULLABLE | General profile notes |
| `created_at` | `TIMESTAMP` | — | Created timestamp |
| `updated_at` | `TIMESTAMP` | — | Updated timestamp |

**Indexes:** `UNIQUE (orphan_code)`, `INDEX (family_id)`, `INDEX (full_name)`, `INDEX (benefit_status)`, `INDEX (sponsorship_status)`, `INDEX (birth_date)`

---

### 11. `guardians`

**Purpose:** Full historical chain of responsible guardians authorized to receive disbursements on an orphan's behalf. Never deletes past guardians.

| Field | Type | Constraints | Description |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | Unique guardian record ID |
| `orphan_id` | `BIGINT UNSIGNED` | FK → `orphans.id`, RESTRICT | Orphan represented |
| `full_name` | `VARCHAR(255)` | NOT NULL | Guardian's full name |
| `relationship` | `VARCHAR(80)` | NOT NULL | Relation to child (mother, uncle, grandmother, etc.) |
| `national_id` | `VARCHAR(60)` | NULLABLE | Optional ID reference for payout verification |
| `phone` | `VARCHAR(30)` | NULLABLE | Contact phone |
| `address` | `TEXT` | NULLABLE | Residence address |
| `effective_from` | `DATE` | NOT NULL | Start date of guardianship |
| `effective_to` | `DATE` | NULLABLE | End date (`NULL` = current active guardian) |
| `is_current` | `BOOLEAN` | DEFAULT `true` | Fast indicator of current active guardian |
| `notes` | `TEXT` | NULLABLE | Change reason or approval note |
| `created_at` | `TIMESTAMP` | — | Created timestamp |
| `updated_at` | `TIMESTAMP` | — | Updated timestamp |

**Indexes:** `INDEX (orphan_id, is_current)`, `INDEX (full_name)`, `INDEX (phone)`

---

### 12. `sponsors`

**Purpose:** Independent sponsor profile supporting one or multiple current and historical sponsorships.

| Field | Type | Constraints | Description |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | Unique sponsor PK |
| `sponsor_code` | `VARCHAR(40)` | UNIQUE, NOT NULL | Permanent immutable sponsor identifier |
| `full_name` | `VARCHAR(255)` | NOT NULL | Sponsor name or organization |
| `sponsor_type` | `ENUM` | DEFAULT `'individual'` | `'individual'`, `'organization'` |
| `phone` | `VARCHAR(30)` | NULLABLE | Contact phone |
| `email` | `VARCHAR(255)` | NULLABLE | Optional email |
| `address` | `TEXT` | NULLABLE | Optional address |
| `status` | `ENUM` | DEFAULT `'active'` | `'active'`, `'inactive'` |
| `notes` | `TEXT` | NULLABLE | Administrative notes |
| `created_at` | `TIMESTAMP` | — | Created timestamp |
| `updated_at` | `TIMESTAMP` | — | Updated timestamp |

**Indexes:** `UNIQUE (sponsor_code)`, `INDEX (full_name)`, `INDEX (phone)`, `INDEX (status)`

---

### 13. `sponsorships`

**Purpose:** Independent historical contract linking one `orphan` to one `sponsor`. Ending or pausing preserves both entities and exposes uncovered gaps clearly.

| Field | Type | Constraints | Description |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | Unique sponsorship ID |
| `orphan_id` | `BIGINT UNSIGNED` | FK → `orphans.id`, RESTRICT | Sponsored orphan |
| `sponsor_id` | `BIGINT UNSIGNED` | FK → `sponsors.id`, RESTRICT | Sponsor |
| `age_bracket_id` | `BIGINT UNSIGNED` | FK → `age_brackets.id`, RESTRICT | Bracket snapshot at creation |
| `sponsorship_rate_id` | `BIGINT UNSIGNED` | FK → `sponsorship_rates.id`, RESTRICT | Rate version snapshot at creation |
| `start_date` | `DATE` | NOT NULL | Contract start date |
| `end_date` | `DATE` | NULLABLE | Contract end date (`NULL` = open/active) |
| `status` | `ENUM` | DEFAULT `'active'` | `'active'`, `'paused'`, `'ended'` |
| `end_reason` | `TEXT` | NULLABLE | Reason for pausing or ending |
| `overlap_override_by` | `BIGINT UNSIGNED` | FK → `users.id`, RESTRICT, NULLABLE | User who approved an exceptional overlap |
| `created_by` | `BIGINT UNSIGNED` | FK → `users.id`, RESTRICT | User who registered the sponsorship |
| `notes` | `TEXT` | NULLABLE | Additional notes |
| `created_at` | `TIMESTAMP` | — | Created timestamp |
| `updated_at` | `TIMESTAMP` | — | Updated timestamp |

**Indexes:** `INDEX (orphan_id, status, start_date, end_date)`, `INDEX (sponsor_id, status)`

---

### 14. `receipts`

**Purpose:** Official collection receipt header issued when money is **actually received** from a sponsor. Supports covering multiple orphans/months per receipt. Immutable once posted.

| Field | Type | Constraints | Description |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | Unique receipt ID |
| `receipt_number` | `VARCHAR(50)` | UNIQUE, NOT NULL | Printed sequential/unique receipt number |
| `sponsor_id` | `BIGINT UNSIGNED` | FK → `sponsors.id`, RESTRICT | Paying sponsor |
| `payment_method_id` | `BIGINT UNSIGNED` | FK → `payment_methods.id`, RESTRICT | Payment method |
| `payment_date` | `DATE` | NOT NULL | Actual date funds were received |
| `total_amount` | `DECIMAL(12,2)` | NOT NULL | Total collected (`SUM(receipt_items.total_amount)`) |
| `orphan_share_total` | `DECIMAL(12,2)` | NOT NULL | Portion restricted to orphans |
| `association_share_total` | `DECIMAL(12,2)` | NOT NULL | Portion allocated to association categories |
| `status` | `ENUM` | DEFAULT `'posted'` | `'posted'`, `'reversed'` |
| `reversed_receipt_id` | `BIGINT UNSIGNED` | FK → `receipts.id`, RESTRICT, NULLABLE | Points to original receipt if this is a reversal |
| `reversal_reason` | `TEXT` | NULLABLE | Mandatory when reversing |
| `created_by` | `BIGINT UNSIGNED` | FK → `users.id`, RESTRICT | Cashier who posted the receipt |
| `notes` | `TEXT` | NULLABLE | Receipt notes |
| `created_at` | `TIMESTAMP` | — | Created timestamp |

**Constraints:** `UNIQUE (receipt_number)`
**Indexes:** `INDEX (sponsor_id)`, `INDEX (payment_date)`, `INDEX (status)`

---

### 15. `receipt_items`

**Purpose:** Per-orphan, per-month distribution of a collection receipt. Prevents double-collection of the same orphan and month.

| Field | Type | Constraints | Description |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | Unique receipt line ID |
| `receipt_id` | `BIGINT UNSIGNED` | FK → `receipts.id`, RESTRICT | Parent receipt |
| `sponsorship_id` | `BIGINT UNSIGNED` | FK → `sponsorships.id`, RESTRICT | Linked sponsorship |
| `orphan_id` | `BIGINT UNSIGNED` | FK → `orphans.id`, RESTRICT | Benefiting orphan |
| `sponsorship_rate_id` | `BIGINT UNSIGNED` | FK → `sponsorship_rates.id`, RESTRICT | Rate snapshot applied |
| `billing_year` | `SMALLINT UNSIGNED` | NOT NULL | Covered year (e.g., `2026`) |
| `billing_month` | `TINYINT UNSIGNED` | NOT NULL | Covered month (`1..12`) |
| `is_retroactive` | `BOOLEAN` | DEFAULT `false` | True if covering an unpaid past period |
| `total_amount` | `DECIMAL(12,2)` | NOT NULL | Total amount for this orphan-month |
| `orphan_share` | `DECIMAL(12,2)` | NOT NULL | Restricted amount owed to orphan |
| `association_share` | `DECIMAL(12,2)` | NOT NULL | Portion allocated to association |
| `is_active` | `BOOLEAN` | DEFAULT `true` | Set to `false` when parent receipt is reversed |
| `created_at` | `TIMESTAMP` | — | Created timestamp |

**Invariant:** Double-collection guard: application + conditional/active-flag check guarantees no two rows with `is_active = true` share `(orphan_id, billing_year, billing_month)`.
**Indexes:** `INDEX (receipt_id)`, `INDEX (sponsorship_id)`, `INDEX (orphan_id, billing_year, billing_month, is_active)`

---

### 16. `disbursements`

**Purpose:** Official payout receipt header issued when collected entitlements are **actually handed over** to the orphan's verified current guardian. Immutable once posted.

| Field | Type | Constraints | Description |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | Unique disbursement ID |
| `disbursement_number` | `VARCHAR(50)` | UNIQUE, NOT NULL | Printed payout receipt number |
| `orphan_id` | `BIGINT UNSIGNED` | FK → `orphans.id`, RESTRICT | Orphan receiving benefit |
| `guardian_id` | `BIGINT UNSIGNED` | FK → `guardians.id`, RESTRICT | Verified guardian receiving payout |
| `payment_method_id` | `BIGINT UNSIGNED` | FK → `payment_methods.id`, RESTRICT | Delivery method |
| `disbursement_date` | `DATE` | NOT NULL | Actual payout date |
| `total_amount` | `DECIMAL(12,2)` | NOT NULL | Total paid out (`<= orphan available restricted balance`) |
| `status` | `ENUM` | DEFAULT `'posted'` | `'posted'`, `'reversed'` |
| `reversed_disbursement_id` | `BIGINT UNSIGNED` | FK → `disbursements.id`, RESTRICT, NULLABLE | Original disbursement if reversed |
| `reversal_reason` | `TEXT` | NULLABLE | Mandatory when reversing |
| `exception_note` | `TEXT` | NULLABLE | Required if paid to non-current guardian under approval |
| `created_by` | `BIGINT UNSIGNED` | FK → `users.id`, RESTRICT | Officer executing payout |
| `notes` | `TEXT` | NULLABLE | Notes shown on printable receipt |
| `created_at` | `TIMESTAMP` | — | Created timestamp |

**Constraints:** `UNIQUE (disbursement_number)`
**Indexes:** `INDEX (orphan_id)`, `INDEX (guardian_id)`, `INDEX (disbursement_date)`, `INDEX (status)`

---

### 17. `disbursement_items`

**Purpose:** Exact breakdown of which collected orphan-months/amounts were satisfied by a disbursement.

| Field | Type | Constraints | Description |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | Unique item ID |
| `disbursement_id` | `BIGINT UNSIGNED` | FK → `disbursements.id`, RESTRICT | Parent disbursement |
| `receipt_item_id` | `BIGINT UNSIGNED` | FK → `receipt_items.id`, RESTRICT, NULLABLE | Linked collected month line (optional if FIFO/balance payout) |
| `billing_year` | `SMALLINT UNSIGNED` | NULLABLE | Year covered |
| `billing_month` | `TINYINT UNSIGNED` | NULLABLE | Month covered (`1..12`) |
| `amount` | `DECIMAL(12,2)` | NOT NULL | Disbursed amount for this line |
| `is_active` | `BOOLEAN` | DEFAULT `true` | Set to `false` when parent disbursement is reversed |
| `created_at` | `TIMESTAMP` | — | Created timestamp |

**Indexes:** `INDEX (disbursement_id)`, `INDEX (receipt_item_id)`

---

### 18. `association_expenses`

**Purpose:** Actual association expense payments recorded by category and financial month (supports multiple partial payments and aggregate salaries with zero individual employee records).

| Field | Type | Constraints | Description |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | Unique expense payment ID |
| `voucher_number` | `VARCHAR(50)` | UNIQUE, NOT NULL | Paper voucher / reference number |
| `expense_category_id` | `BIGINT UNSIGNED` | FK → `expense_categories.id`, RESTRICT | Category (e.g., rent, aggregate salaries) |
| `payment_method_id` | `BIGINT UNSIGNED` | FK → `payment_methods.id`, RESTRICT | Payment method |
| `billing_year` | `SMALLINT UNSIGNED` | NOT NULL | Financial period year this expense belongs to |
| `billing_month` | `TINYINT UNSIGNED` | NOT NULL | Financial period month (`1..12`) |
| `payment_date` | `DATE` | NOT NULL | Actual date cash was paid (may differ from billing month) |
| `amount` | `DECIMAL(12,2)` | NOT NULL | Paid amount |
| `is_overrun` | `BOOLEAN` | DEFAULT `false` | True if total actual spend exceeded monthly allocation |
| `overrun_approved_by` | `BIGINT UNSIGNED` | FK → `users.id`, RESTRICT, NULLABLE | Approver when overrun occurred |
| `status` | `ENUM` | DEFAULT `'posted'` | `'posted'`, `'reversed'` |
| `reversed_expense_id` | `BIGINT UNSIGNED` | FK → `association_expenses.id`, RESTRICT, NULLABLE | Original entry if reversed |
| `reversal_reason` | `TEXT` | NULLABLE | Mandatory when reversing |
| `created_by` | `BIGINT UNSIGNED` | FK → `users.id`, RESTRICT | Officer recording payment |
| `notes` | `TEXT` | NULLABLE | Notes |
| `created_at` | `TIMESTAMP` | — | Created timestamp |

**Constraints:** `UNIQUE (voucher_number)`
**Indexes:** `INDEX (expense_category_id, billing_year, billing_month, status)`, `INDEX (payment_date)`

---

### 19. `treasury_transactions`

**Purpose:** Append-only cash ledger separating **orphan-restricted funds** from **association-available funds**. Unpaid/due amounts never appear here.

| Field | Type | Constraints | Description |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | Unique ledger entry ID |
| `direction` | `ENUM` | NOT NULL | `'in'`, `'out'` |
| `fund_bucket` | `ENUM` | NOT NULL | `'orphan_restricted'`, `'association_general'` |
| `transaction_type` | `ENUM` | NOT NULL | `'receipt'`, `'receipt_reversal'`, `'disbursement'`, `'disbursement_reversal'`, `'expense'`, `'expense_reversal'`, `'surplus_transfer'`, `'adjustment'` |
| `reference_type` | `VARCHAR(60)` | NOT NULL | Source entity (`receipt`, `disbursement`, `association_expense`, etc.) |
| `reference_id` | `BIGINT UNSIGNED` | NOT NULL | Source record ID |
| `payment_method_id` | `BIGINT UNSIGNED` | FK → `payment_methods.id`, RESTRICT | Payment method |
| `amount` | `DECIMAL(12,2)` | NOT NULL | Positive movement amount |
| `transaction_date` | `DATE` | NOT NULL | Actual cash movement date |
| `billing_year` | `SMALLINT UNSIGNED` | NULLABLE | Related financial year |
| `billing_month` | `TINYINT UNSIGNED` | NULLABLE | Related financial month |
| `created_by` | `BIGINT UNSIGNED` | FK → `users.id`, RESTRICT | Acting user |
| `notes` | `TEXT` | NULLABLE | Context note |
| `created_at` | `TIMESTAMP` | — | Created timestamp |

**Core Formula:**
- `orphan_restricted_balance` = `SUM(in) - SUM(out)` where `fund_bucket = 'orphan_restricted'`.
- `association_available_balance` = `SUM(in) - SUM(out)` where `fund_bucket = 'association_general'`.
**Indexes:** `INDEX (fund_bucket, transaction_date)`, `INDEX (reference_type, reference_id)`, `INDEX (billing_year, billing_month)`

---

### 20. `in_kind_aid_disbursements`

**Purpose:** Records non-cash aid handed to a family or orphan (no warehouse stock management in v1).

| Field | Type | Constraints | Description |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | Unique aid disbursement ID |
| `aid_type_id` | `BIGINT UNSIGNED` | FK → `in_kind_aid_types.id`, RESTRICT | Aid item type |
| `family_id` | `BIGINT UNSIGNED` | FK → `families.id`, RESTRICT | Recipient family |
| `orphan_id` | `BIGINT UNSIGNED` | FK → `orphans.id`, RESTRICT, NULLABLE | Specific orphan (optional if household-wide) |
| `quantity` | `DECIMAL(10,2)` | NOT NULL | Quantity distributed |
| `disbursement_date` | `DATE` | NOT NULL | Date handed over |
| `created_by` | `BIGINT UNSIGNED` | FK → `users.id`, RESTRICT | Staff member delivering aid |
| `notes` | `TEXT` | NULLABLE | Notes |
| `created_at` | `TIMESTAMP` | — | Created timestamp |

**Indexes:** `INDEX (family_id, disbursement_date)`, `INDEX (orphan_id)`, `INDEX (aid_type_id)`

---

### 21. `alerts`

**Purpose:** Tracks actionable alerts (upcoming age-bracket transitions, overdue sponsorships, and monthly budget overruns).

| Field | Type | Constraints | Description |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | Unique alert ID |
| `alert_type` | `ENUM` | NOT NULL | `'age_transition'`, `'sponsorship_end'`, `'overdue_payment'`, `'budget_overrun'` |
| `orphan_id` | `BIGINT UNSIGNED` | FK → `orphans.id`, RESTRICT, NULLABLE | Related orphan |
| `sponsorship_id` | `BIGINT UNSIGNED` | FK → `sponsorships.id`, RESTRICT, NULLABLE | Related sponsorship |
| `expense_category_id` | `BIGINT UNSIGNED` | FK → `expense_categories.id`, RESTRICT, NULLABLE | Related category |
| `title` | `VARCHAR(180)` | NOT NULL | Short alert title |
| `message` | `TEXT` | NOT NULL | Details (e.g., current vs. new rate & date) |
| `due_date` | `DATE` | NULLABLE | Target transition or due date |
| `status` | `ENUM` | DEFAULT `'open'` | `'open'`, `'acknowledged'`, `'resolved'` |
| `created_at` | `TIMESTAMP` | — | Created timestamp |
| `updated_at` | `TIMESTAMP` | — | Updated timestamp |

**Indexes:** `INDEX (status, alert_type)`, `INDEX (orphan_id)`, `INDEX (due_date)`

---

### 22. `attachments`

**Purpose:** Private document references (scanned signed receipts, guardian ID copies, exception approvals) stored outside public web roots.

| Field | Type | Constraints | Description |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | Unique attachment ID |
| `attachable_type` | `VARCHAR(80)` | NOT NULL | Target entity (`disbursement`, `receipt`, `orphan`, `family`, `association_expense`) |
| `attachable_id` | `BIGINT UNSIGNED` | NOT NULL | Target entity ID |
| `original_name` | `VARCHAR(255)` | NOT NULL | Sanitized display filename |
| `storage_path` | `VARCHAR(500)` | NOT NULL | Private storage key |
| `mime_type` | `VARCHAR(100)` | NOT NULL | Verified MIME type |
| `size_bytes` | `BIGINT UNSIGNED` | NOT NULL | File size |
| `uploaded_by` | `BIGINT UNSIGNED` | FK → `users.id`, RESTRICT | Uploading user |
| `created_at` | `TIMESTAMP` | — | Created timestamp |

**Indexes:** `INDEX (attachable_type, attachable_id)`

---

### 23. `audit_logs`

**Purpose:** Immutable audit trail recording who did what, when, and why across all sensitive administrative and financial operations.

| Field | Type | Constraints | Description |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | Unique log entry ID |
| `user_id` | `BIGINT UNSIGNED` | FK → `users.id`, RESTRICT, NULLABLE | Acting user (`NULL` for system tasks) |
| `action` | `VARCHAR(80)` | NOT NULL | Event key (e.g., `receipt.posted`, `guardian.changed`, `report.exported`) |
| `entity_type` | `VARCHAR(80)` | NOT NULL | Affected entity name |
| `entity_id` | `BIGINT UNSIGNED` | NULLABLE | Affected record ID |
| `old_values` | `JSON` | NULLABLE | Previous state snapshot (secrets excluded) |
| `new_values` | `JSON` | NULLABLE | New state snapshot (secrets excluded) |
| `reason` | `TEXT` | NULLABLE | Optional justification / reversal reason |
| `ip_address` | `VARCHAR(45)` | NULLABLE | Request IP |
| `created_at` | `TIMESTAMP` | — | Immutable event timestamp |

**Indexes:** `INDEX (entity_type, entity_id)`, `INDEX (user_id, created_at)`, `INDEX (action)`

---

### 24. `system_settings`

**Purpose:** Configurable association-wide policies stored outside hardcoded logic (alert lead time, receipt prefix, currency label, association details for printable receipts).

| Field | Type | Constraints | Description |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | Unique setting ID |
| `key` | `VARCHAR(100)` | UNIQUE, NOT NULL | Setting key |
| `value` | `JSON` | NOT NULL | Setting value |
| `description` | `VARCHAR(255)` | NULLABLE | Human explanation |
| `updated_by` | `BIGINT UNSIGNED` | FK → `users.id`, RESTRICT, NULLABLE | Last updating user |
| `updated_at` | `TIMESTAMP` | — | Last update timestamp |

**Constraints:** `UNIQUE (key)`
