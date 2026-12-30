# BUSINESS_RULES.md — Domain Rules and Invariants

Canonical source of truth for all business rules derived from the master functional specification. Reference rule IDs (e.g., `BR-05`) in phase specs and tests.

---

## 1. Core Domain Concepts

| Term | Definition |
|---|---|
| **Family (`أسرة`)** | Grouping record for shared household data (mother, deceased father, address, phones). Children remain independent orphan profiles. |
| **Orphan (`يتيم`)** | Independent beneficiary with a permanent unique code (`orphan_code`) unaffected by sponsor, guardian, or status changes. |
| **Guardian (`مسؤول`)** | Authorized person receiving disbursements on the orphan's behalf (mother, uncle, grandparent, etc.). Historical guardians are preserved. |
| **Sponsor (`كافل`)** | Independent donor entity with a permanent unique code (`sponsor_code`); can sponsor one or multiple orphans simultaneously or historically. |
| **Sponsorship (`كفالة`)** | Time-bounded independent contract linking one orphan to one sponsor. Ending a sponsorship never deletes either party or past history. |
| **Due (`مستحق`)** | Theoretical amount expected for active periods based on effective-dated rates. Not cash in treasury. |
| **Collected (`محصل`)** | Money actually received from a sponsor and posted on an approved receipt. Enters treasury. |
| **Disbursed (`مسلّم`)** | Money actually handed to the verified current guardian on an approved disbursement receipt. Leaves treasury. |
| **Restricted Orphan Balance** | `collected_orphan_share - disbursed_amount`. Belongs strictly to the orphan and is **never** association surplus or general expense funds. |
| **Association Allocation (`مخصص`)** | Planned monthly budget per expense category (e.g., rent, aggregate salaries). Planned != actually spent. |

---

## 2. Business Rules & Invariants

### Entity Independence & History
- **BR-01:** Orphan and sponsor profiles are strictly independent; creating or ending a sponsorship never merges or deletes either profile.
- **BR-02:** Every orphan receives a unique, immutable `orphan_code`; every sponsor receives a unique, immutable `sponsor_code`.
- **BR-03:** Complete historical records are preserved: terminated beneficiaries, ended sponsorships, past guardians, and financial records are never hard-deleted.
- **BR-04:** Changing an orphan's guardian closes the previous guardian's `effective_to` date and records a new active guardian row. Only the active guardian may receive disbursements unless a documented exception is approved.

### Sponsorship Lifecycle & Coverage
- **BR-05:** Prevent overlapping active sponsorships for the same orphan on the same date period without an explicit documented override/permission.
- **BR-06:** When a sponsor stops, record `end_date` and `end_reason`. A returning/new sponsor always creates a **new** sponsorship record; past gaps remain visible.
- **BR-07:** When covering past unpaid months under a new sponsorship, verify none of those `(orphan_id, billing_month)` pairs were already collected on a non-reversed receipt. Mark them explicitly as retroactive coverage without silently rewriting the new sponsorship's start date.
- **BR-08:** Terminating a family/orphan benefit records `benefit_end_date` and `benefit_end_reason`, flags any remaining un-disbursed orphan balance for settlement review, and retains all history.

### Age Brackets, Rates & Policies
- **BR-09:** Age brackets and sponsorship amounts are configurable and effective-dated (`effective_from` / `effective_to`). Updating a rate never recalculates past months retroactively.
- **BR-10:** Generate advance alerts (default: 3 months prior, configurable) before an orphan crosses into a higher age bracket, showing current rate, new rate, and effective date.
- **BR-11:** Default end-of-sponsorship policy (configurable): boys end at age 18; girls may continue past 18 until marriage, employment, or approved independence. Exceptions require documented administrative approval.

### Financial Separation & Non-Destructive Corrections
- **BR-12:** Strictly separate three metrics per orphan and per period: **Due**, **Collected**, and **Disbursed**. Never collapse them into a single balance figure.
- **BR-13:** An amount is only recorded in `treasury_transactions` when **actually collected** or **actually disbursed**. Unpaid/due amounts never enter the treasury balance.
- **BR-14:** Collected orphan-share funds that have not been disbursed remain **restricted liabilities** owed to the orphan. They are strictly excluded from association surplus and general expense availability.
- **BR-15:** One receipt can cover **multiple orphans and/or multiple months**, provided `receipt_items` explicitly record the exact orphan, `(year, month)`, total amount, orphan share, and association share per line.
- **BR-16:** Enforce uniqueness against double-collection of the same `(orphan_id, billing_year, billing_month)` across all active (non-reversed) receipt items.
- **BR-17:** A disbursement cannot exceed the orphan's available **collected-not-yet-disbursed** balance.
- **BR-18:** Approved financial records (`receipts`, `disbursements`, `association_expenses`, `treasury_transactions`) are **immutable**. Mistakes are corrected exclusively via linked reversal/cancellation entries requiring reason, user, and timestamp.

### Association Expenses & Aggregate Salaries
- **BR-19:** The system does **not** manage individual employee records or individual payroll. Salaries are recorded strictly as **aggregate payments** under the salaries expense category per financial month (`billing_year`, `billing_month`).
- **BR-20:** Separate `financial_period` (`billing_year`, `billing_month`) from `actual_payment_date` on every expense payment.
- **BR-21:** Multiple partial expense payments may be recorded under the same category and financial month; actual spend equals their sum (excluding reversed entries).
- **BR-22:** When actual spending exceeds a category's monthly allocation, display the exact overrun clearly and require appropriate authorization/approval—never silently increase the allocation.
- **BR-23:** Monthly allocation changes are effective-dated and never alter historical month calculations.

### In-Kind Aid
- **BR-24:** In v1, in-kind aid tracks **disbursements only** (recipient family or orphan, aid type, quantity, date, staff member, notes). No warehouse stock tracking is required.

### Audit & Security
- **BR-25:** Every sensitive action (profile creation/update, guardian change, sponsorship change, rate/allocation change, receipt/disbursement posting or reversal, expense posting, aid disbursement, role/permission change, report export) must write an immutable `audit_logs` entry.
- **BR-26:** Enforce role-based access control (view, create, update, approve, reverse, print, export) on the server side for every route and resource.

---

## 3. State Transitions

| Entity | From | Trigger / Action | To | Allowed Role | Conditions |
|---|---|---|---|---|---|
| `orphans.benefit_status` | `active` | Terminate benefit | `terminated` | `orphan_registrar` / `system_admin` | Reason & date required; review remaining balance |
| `orphans.benefit_status` | `terminated` | Re-activate benefit | `active` | `management_auditor` / `system_admin` | Documented reason required |
| `sponsorships.status` | `active` | Sponsor stops / pauses | `paused` / `ended` | `sponsorship_coordinator` | Date & reason required; history preserved |
| `sponsorships.status` | `paused` | Resume | `active` | `sponsorship_coordinator` | No overlapping active sponsorship |
| `receipts.status` | `posted` | Reverse / cancel | `reversed` | Authorized approver | Creates compensating reversal & treasury entry; reason required |
| `disbursements.status` | `posted` | Reverse / cancel | `reversed` | Authorized approver | Creates compensating reversal & treasury entry; reason required |
| `association_expenses.status` | `posted` | Reverse / cancel | `reversed` | Authorized approver | Creates compensating reversal & treasury entry; reason required |

---

## 4. Policies & Standards

- **Precision:** Store all currency amounts as `DECIMAL(12, 2)` (never floats).
- **Timezone & Dates:** Store timestamps in UTC; store financial months explicitly as `(billing_year, billing_month)` integers so reporting is timezone-safe.
- **Printing & Paper Receipts:** Both collection and disbursement receipts must have print-ready layouts including signature/thumbprint space for guardians and unique receipt numbers.
- **Search:** Support fast lookup by orphan name, `orphan_code`, deceased father name, mother/guardian name, phone number, family name, and area/address.
