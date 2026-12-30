# DATABASE.md — مخطط قاعدة البيانات الكامل (مرتب طوبولوجياً) *(نسخة عربية مؤقتة)*

## فلسفة التصميم

مخطط علائقي (MySQL / MariaDB InnoDB) يدعم:
- **ترتيب طوبولوجي صارم:** كل جدول مرجعي (`PK`) يُذكر **قبل** أي جدول يشير إليه بـ (`FK`).
- **حفظ التاريخ ومنع الحذف الصامت:** لا حذف نهائي للسجلات المالية أو الكفالات أو المسؤولين؛ التصحيح عبر قيود عكس مرتبطة.
- **فصل مالي صارم:** تمييز دقيق بين المستحق، المحصل، المسلّم، رصيد اليتيم المقيّد، ورصيد الجمعية المتاح.
- **دقة عشرية:** جميع المبالغ `DECIMAL(12, 2)`، والفترات المالية `(billing_year, billing_month)`.
- **بدون موارد بشرية:** المرتبات تُسجَّل كدفعات إجمالية تحت بندها فقط.

---

## عدد الجداول: 24 جدولاً (صفر مراجع FK متقدمة)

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

## الجداول بالتفصيل

### 1. `roles`
**الوظيفة:** تعريف أدوار النظام ومجموعة صلاحيات كل دور.

| الحقل | النوع | القيود | الوصف |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | معرف الدور |
| `code` | `VARCHAR(60)` | UNIQUE, NOT NULL | الرمز البرمجي (`system_admin`, `cashier`...) |
| `name` | `VARCHAR(120)` | NOT NULL | الاسم المعروض |
| `description` | `VARCHAR(255)` | NULLABLE | وصف الدور |
| `permissions` | `JSON` | NOT NULL | قائمة الصلاحيات المسموحة |
| `is_system` | `BOOLEAN` | DEFAULT `false` | دور نظام محمي |
| `created_at` / `updated_at` | `TIMESTAMP` | — | تواريخ الإنشاء والتحديث |

### 2. `users`
**الوظيفة:** حسابات الموظفين والإدارة لتسجيل الدخول وتوثيق كل عملية.

| الحقل | النوع | القيود | الوصف |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | معرف المستخدم |
| `role_id` | `BIGINT UNSIGNED` | FK → `roles.id`, RESTRICT | الدور المسند |
| `name` | `VARCHAR(255)` | NOT NULL | الاسم الكامل |
| `username` | `VARCHAR(100)` | UNIQUE, NULLABLE | اسم دخول اختياري |
| `email` | `VARCHAR(255)` | UNIQUE, NOT NULL | البريد الإلكتروني |
| `password` | `VARCHAR(255)` | NOT NULL | كلمة المرور المجزّأة |
| `phone` | `VARCHAR(30)` | NULLABLE | رقم الهاتف |
| `is_active` | `BOOLEAN` | DEFAULT `true` | حالة الحساب |
| `last_login_at` | `TIMESTAMP` | NULLABLE | آخر دخول ناجح |
| `remember_token` | `VARCHAR(100)` | NULLABLE | رمز التذكر |
| `created_at` / `updated_at` | `TIMESTAMP` | — | تواريخ الإنشاء والتحديث |

### 3. `payment_methods`
**الوظيفة:** وسائل الدفع المعتمدة (نقدي، تحويل بنكي، شيك...).

| الحقل | النوع | القيود | الوصف |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | المعرف |
| `name` | `VARCHAR(80)` | UNIQUE, NOT NULL | اسم الوسيلة |
| `is_active` | `BOOLEAN` | DEFAULT `true` | متاحة للعمليات الجديدة |
| `created_at` / `updated_at` | `TIMESTAMP` | — | التواريخ |

### 4. `age_brackets`
**الوظيفة:** الفئات العمرية القابلة للتعديل وقواعد انتهاء الكفالة والتنبيه.

| الحقل | النوع | القيود | الوصف |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | المعرف |
| `name` | `VARCHAR(100)` | NOT NULL | اسم الفئة (مثل `0-6`, `6-12`, `12-18`) |
| `min_age_years` | `TINYINT UNSIGNED` | NOT NULL | الحد الأدنى للعمر |
| `max_age_years` | `TINYINT UNSIGNED` | NULLABLE | الحد الأعلى (`NULL` = بدون حد) |
| `gender_scope` | `ENUM` | DEFAULT `'all'` | `'all'`, `'male'`, `'female'` |
| `ends_sponsorship_at_max` | `BOOLEAN` | DEFAULT `false` | تنبيه انتهاء الكفالة عند بلوغ الحد الأعلى |
| `alert_months_before` | `TINYINT UNSIGNED` | DEFAULT `3` | أشهر التنبيه المسبق |
| `is_active` | `BOOLEAN` | DEFAULT `true` | الحالة |
| `created_at` / `updated_at` | `TIMESTAMP` | — | التواريخ |

### 5. `sponsorship_rates`
**الوظيفة:** سجل قيم الكفالة المؤرخة بسريان وتوزيعها بين حصة اليتيم وحصة الجمعية.

| الحقل | النوع | القيود | الوصف |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | معرف النسخة السعرية |
| `age_bracket_id` | `BIGINT UNSIGNED` | FK → `age_brackets.id`, RESTRICT | الفئة العمرية |
| `total_amount` | `DECIMAL(12,2)` | NOT NULL | قيمة الكفالة الشهرية الكاملة |
| `orphan_share` | `DECIMAL(12,2)` | NOT NULL | صافي حصة اليتيم المقيّدة |
| `association_share` | `DECIMAL(12,2)` | NOT NULL | حصة بنود الجمعية |
| `allocation_details` | `JSON` | NULLABLE | تفصيل اختياري للحصة (إيجار، مرتبات...) |
| `effective_from` | `DATE` | NOT NULL | تاريخ بدء السريان |
| `effective_to` | `DATE` | NULLABLE | تاريخ الانتهاء (`NULL` = سارية حالياً) |
| `approved_by` | `BIGINT UNSIGNED` | FK → `users.id`, RESTRICT | المستخدم المعتمد |
| `notes` | `TEXT` | NULLABLE | ملاحظات القرار |
| `created_at` | `TIMESTAMP` | — | تاريخ الإنشاء |

**ثابت إلزامي:** `total_amount = orphan_share + association_share`.

### 6. `expense_categories`
**الوظيفة:** بنود مصروفات الجمعية (إيجار، مرتبات إجمالية، كهرباء ومياه، صيانة...).

| الحقل | النوع | القيود | الوصف |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | المعرف |
| `code` | `VARCHAR(60)` | UNIQUE, NOT NULL | الرمز البرمجي |
| `name` | `VARCHAR(120)` | NOT NULL | اسم البند |
| `description` | `VARCHAR(255)` | NULLABLE | الوصف |
| `is_aggregate_salary` | `BOOLEAN` | DEFAULT `false` | يميّز بند المرتبات الإجمالية |
| `is_active` | `BOOLEAN` | DEFAULT `true` | الحالة |
| `created_at` / `updated_at` | `TIMESTAMP` | — | التواريخ |

### 7. `expense_category_allocations`
**الوظيفة:** المخصص الشهري المخطط لكل بند مع تاريخ سريان يحمي الحسابات السابقة.

| الحقل | النوع | القيود | الوصف |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | المعرف |
| `expense_category_id` | `BIGINT UNSIGNED` | FK → `expense_categories.id`, RESTRICT | البند المالي |
| `monthly_amount` | `DECIMAL(12,2)` | NOT NULL | المبلغ المخصص شهرياً |
| `effective_from` | `DATE` | NOT NULL | تاريخ بدء السريان |
| `effective_to` | `DATE` | NULLABLE | تاريخ الانتهاء (`NULL` = سارٍ) |
| `approved_by` | `BIGINT UNSIGNED` | FK → `users.id`, RESTRICT | المعتمد |
| `notes` | `TEXT` | NULLABLE | ملاحظات |
| `created_at` | `TIMESTAMP` | — | تاريخ الإنشاء |

### 8. `in_kind_aid_types`
**الوظيفة:** أنواع المساعدات العينية (بطانيات، أرز، دقيق، ملابس...).

| الحقل | النوع | القيود | الوصف |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | المعرف |
| `name` | `VARCHAR(120)` | UNIQUE, NOT NULL | نوع المساعدة |
| `unit` | `VARCHAR(40)` | NOT NULL | الوحدة (قطعة، كيس، صندوق...) |
| `is_active` | `BOOLEAN` | DEFAULT `true` | الحالة |
| `created_at` / `updated_at` | `TIMESTAMP` | — | التواريخ |

### 9. `families`
**الوظيفة:** ملف الأسرة المشترك الذي يجمع الأبناء الأيتام مع بقاء كل طفل مستقلاً.

| الحقل | النوع | القيود | الوصف |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | المعرف |
| `family_code` | `VARCHAR(40)` | UNIQUE, NOT NULL | معرف الأسرة الثابت |
| `family_name` | `VARCHAR(255)` | NOT NULL | اسم الأسرة |
| `deceased_father_name` | `VARCHAR(255)` | NULLABLE | اسم الأب المتوفى (حقل بحث رئيسي) |
| `father_death_date` | `DATE` | NULLABLE | تاريخ الوفاة |
| `mother_name` | `VARCHAR(255)` | NULLABLE | اسم الأم |
| `mother_status` | `VARCHAR(80)` | NULLABLE | حالة الأم |
| `primary_phone` / `secondary_phone` | `VARCHAR(30)` | NULLABLE | أرقام التواصل |
| `area` | `VARCHAR(120)` | NULLABLE | المنطقة |
| `address` | `TEXT` | NULLABLE | العنوان التفصيلي |
| `status` | `ENUM` | DEFAULT `'active'` | `'active'`, `'benefit_ended'` |
| `benefit_ended_at` | `DATE` | NULLABLE | تاريخ إنهاء الاستفادة |
| `benefit_end_reason` | `TEXT` | NULLABLE | سبب الإنهاء |
| `notes` | `TEXT` | NULLABLE | ملاحظات اجتماعية/إدارية |
| `created_at` / `updated_at` | `TIMESTAMP` | — | التواريخ |

### 10. `orphans`
**الوظيفة:** ملف اليتيم المستقل بمعرّف دائم لا يتغير بتغير الكافل أو المسؤول.

| الحقل | النوع | القيود | الوصف |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | المعرف الداخلي |
| `orphan_code` | `VARCHAR(40)` | UNIQUE, NOT NULL | المعرف الدائم لليتيم |
| `family_id` | `BIGINT UNSIGNED` | FK → `families.id`, RESTRICT | الأسرة |
| `current_age_bracket_id` | `BIGINT UNSIGNED` | FK → `age_brackets.id`, RESTRICT, NULLABLE | الفئة العمرية الحالية (cached) |
| `full_name` | `VARCHAR(255)` | NOT NULL | الاسم الكامل |
| `gender` | `ENUM` | NOT NULL | `'male'`, `'female'` |
| `birth_date` | `DATE` | NOT NULL | تاريخ الميلاد |
| `benefit_status` | `ENUM` | DEFAULT `'active'` | `'active'`, `'paused'`, `'terminated'` |
| `benefit_start_date` | `DATE` | NOT NULL | بدء الاستفادة |
| `benefit_end_date` | `DATE` | NULLABLE | تاريخ انتهاء الاستفادة |
| `benefit_end_reason` | `TEXT` | NULLABLE | سبب الإنهاء |
| `sponsorship_status` | `ENUM` | DEFAULT `'unsponsored'` | `'sponsored'`, `'unsponsored'`, `'paused'`, `'ended'` |
| `exception_notes` | `TEXT` | NULLABLE | ملاحظة استثناء موثقة |
| `notes` | `TEXT` | NULLABLE | ملاحظات عامة |
| `created_at` / `updated_at` | `TIMESTAMP` | — | التواريخ |

### 11. `guardians`
**الوظيفة:** سجل المسؤولين الحاليين والسابقين عن اليتيم دون حذف أي مسؤول سابق.

| الحقل | النوع | القيود | الوصف |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | المعرف |
| `orphan_id` | `BIGINT UNSIGNED` | FK → `orphans.id`, RESTRICT | اليتيم |
| `full_name` | `VARCHAR(255)` | NOT NULL | اسم المسؤول |
| `relationship` | `VARCHAR(80)` | NOT NULL | صلة القرابة |
| `national_id` | `VARCHAR(60)` | NULLABLE | رقم الهوية (اختياري) |
| `phone` | `VARCHAR(30)` | NULLABLE | الهاتف |
| `address` | `TEXT` | NULLABLE | العنوان |
| `effective_from` | `DATE` | NOT NULL | بدء المسؤولية |
| `effective_to` | `DATE` | NULLABLE | نهاية المسؤولية (`NULL` = الحالي) |
| `is_current` | `BOOLEAN` | DEFAULT `true` | مؤشر المسؤول النشط الحالي |
| `notes` | `TEXT` | NULLABLE | ملاحظات التغيير |
| `created_at` / `updated_at` | `TIMESTAMP` | — | التواريخ |

### 12. `sponsors`
**الوظيفة:** ملف الكافل المستقل القادر على كفالة يتيم واحد أو عدة أيتام.

| الحقل | النوع | القيود | الوصف |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | المعرف |
| `sponsor_code` | `VARCHAR(40)` | UNIQUE, NOT NULL | المعرف الدائم للكافل |
| `full_name` | `VARCHAR(255)` | NOT NULL | اسم الكافل أو الجهة |
| `sponsor_type` | `ENUM` | DEFAULT `'individual'` | `'individual'`, `'organization'` |
| `phone` / `email` / `address` | `VARCHAR`/`TEXT` | NULLABLE | بيانات التواصل |
| `status` | `ENUM` | DEFAULT `'active'` | `'active'`, `'inactive'` |
| `notes` | `TEXT` | NULLABLE | ملاحظات إدارية |
| `created_at` / `updated_at` | `TIMESTAMP` | — | التواريخ |

### 13. `sponsorships`
**الوظيفة:** عقد كفالة تاريخي مستقل يربط يتيماً بكافل ويحفظ الفجوات الزمنية.

| الحقل | النوع | القيود | الوصف |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | المعرف |
| `orphan_id` | `BIGINT UNSIGNED` | FK → `orphans.id`, RESTRICT | اليتيم |
| `sponsor_id` | `BIGINT UNSIGNED` | FK → `sponsors.id`, RESTRICT | الكافل |
| `age_bracket_id` | `BIGINT UNSIGNED` | FK → `age_brackets.id`, RESTRICT | الفئة عند الإنشاء |
| `sponsorship_rate_id` | `BIGINT UNSIGNED` | FK → `sponsorship_rates.id`, RESTRICT | القيمة السارية عند الإنشاء |
| `start_date` | `DATE` | NOT NULL | تاريخ البداية |
| `end_date` | `DATE` | NULLABLE | تاريخ النهاية (`NULL` = نشطة) |
| `status` | `ENUM` | DEFAULT `'active'` | `'active'`, `'paused'`, `'ended'` |
| `end_reason` | `TEXT` | NULLABLE | سبب الإيقاف أو الإنهاء |
| `overlap_override_by` | `BIGINT UNSIGNED` | FK → `users.id`, RESTRICT, NULLABLE | معتمد التداخل الاستثنائي |
| `created_by` | `BIGINT UNSIGNED` | FK → `users.id`, RESTRICT | المسجِّل |
| `notes` | `TEXT` | NULLABLE | ملاحظات |
| `created_at` / `updated_at` | `TIMESTAMP` | — | التواريخ |

### 14. `receipts`
**الوظيفة:** رأس إيصال القبض الفعلي من الكافل (يدعم عدة أيتام/أشهر ولا يُحذف بعد اعتماده).

| الحقل | النوع | القيود | الوصف |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | المعرف |
| `receipt_number` | `VARCHAR(50)` | UNIQUE, NOT NULL | رقم الإيصال المطبوع |
| `sponsor_id` | `BIGINT UNSIGNED` | FK → `sponsors.id`, RESTRICT | الكافل الدافع |
| `payment_method_id` | `BIGINT UNSIGNED` | FK → `payment_methods.id`, RESTRICT | وسيلة الدفع |
| `payment_date` | `DATE` | NOT NULL | تاريخ القبض الفعلي |
| `total_amount` | `DECIMAL(12,2)` | NOT NULL | إجمالي المبلغ المقبوض |
| `orphan_share_total` | `DECIMAL(12,2)` | NOT NULL | إجمالي حصة الأيتام |
| `association_share_total` | `DECIMAL(12,2)` | NOT NULL | إجمالي حصة الجمعية |
| `status` | `ENUM` | DEFAULT `'posted'` | `'posted'`, `'reversed'` |
| `reversed_receipt_id` | `BIGINT UNSIGNED` | FK → `receipts.id`, RESTRICT, NULLABLE | مرجع الإيصال الأصلي عند العكس |
| `reversal_reason` | `TEXT` | NULLABLE | سبب العكس الإلزامي |
| `created_by` | `BIGINT UNSIGNED` | FK → `users.id`, RESTRICT | موظف القبض |
| `notes` | `TEXT` | NULLABLE | ملاحظات |
| `created_at` | `TIMESTAMP` | — | تاريخ الإنشاء |

### 15. `receipt_items`
**الوظيفة:** توزيع كل إيصال قبض على كل يتيم وشهر لمنع ازدواج التحصيل.

| الحقل | النوع | القيود | الوصف |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | المعرف |
| `receipt_id` | `BIGINT UNSIGNED` | FK → `receipts.id`, RESTRICT | الإيصال الأب |
| `sponsorship_id` | `BIGINT UNSIGNED` | FK → `sponsorships.id`, RESTRICT | الكفالة المرتبطة |
| `orphan_id` | `BIGINT UNSIGNED` | FK → `orphans.id`, RESTRICT | اليتيم المستفيد |
| `sponsorship_rate_id` | `BIGINT UNSIGNED` | FK → `sponsorship_rates.id`, RESTRICT | النسخة السعرية المطبقة |
| `billing_year` | `SMALLINT UNSIGNED` | NOT NULL | السنة المغطاة |
| `billing_month` | `TINYINT UNSIGNED` | NOT NULL | الشهر المغطى (`1..12`) |
| `is_retroactive` | `BOOLEAN` | DEFAULT `false` | تغطية فترة سابقة |
| `total_amount` | `DECIMAL(12,2)` | NOT NULL | مبلغ السطر الكلي |
| `orphan_share` | `DECIMAL(12,2)` | NOT NULL | حصة اليتيم المقيّدة |
| `association_share` | `DECIMAL(12,2)` | NOT NULL | حصة الجمعية |
| `is_active` | `BOOLEAN` | DEFAULT `true` | يصبح `false` عند عكس الإيصال |
| `created_at` | `TIMESTAMP` | — | تاريخ الإنشاء |

### 16. `disbursements`
**الوظيفة:** رأس إيصال صرف مستحقات اليتيم للمسؤول الحالي المعتمد (غير قابل للحذف).

| الحقل | النوع | القيود | الوصف |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | المعرف |
| `disbursement_number` | `VARCHAR(50)` | UNIQUE, NOT NULL | رقم إيصال الصرف |
| `orphan_id` | `BIGINT UNSIGNED` | FK → `orphans.id`, RESTRICT | اليتيم |
| `guardian_id` | `BIGINT UNSIGNED` | FK → `guardians.id`, RESTRICT | المسؤول المستلم |
| `payment_method_id` | `BIGINT UNSIGNED` | FK → `payment_methods.id`, RESTRICT | وسيلة التسليم |
| `disbursement_date` | `DATE` | NOT NULL | تاريخ التسليم الفعلي |
| `total_amount` | `DECIMAL(12,2)` | NOT NULL | المبلغ المسلّم |
| `status` | `ENUM` | DEFAULT `'posted'` | `'posted'`, `'reversed'` |
| `reversed_disbursement_id` | `BIGINT UNSIGNED` | FK → `disbursements.id`, RESTRICT, NULLABLE | مرجع الصرف الأصلي عند العكس |
| `reversal_reason` | `TEXT` | NULLABLE | سبب العكس |
| `exception_note` | `TEXT` | NULLABLE | ملاحظة عند الاستلام بغير المسؤول الحالي |
| `created_by` | `BIGINT UNSIGNED` | FK → `users.id`, RESTRICT | موظف الصرف |
| `notes` | `TEXT` | NULLABLE | ملاحظات الإيصال |
| `created_at` | `TIMESTAMP` | — | تاريخ الإنشاء |

### 17. `disbursement_items`
**الوظيفة:** تفصيل الأشهر/الأسطر المغطاة بكل إيصال صرف.

| الحقل | النوع | القيود | الوصف |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | المعرف |
| `disbursement_id` | `BIGINT UNSIGNED` | FK → `disbursements.id`, RESTRICT | إيصال الصرف |
| `receipt_item_id` | `BIGINT UNSIGNED` | FK → `receipt_items.id`, RESTRICT, NULLABLE | السطر المحصل المرتبط |
| `billing_year` | `SMALLINT UNSIGNED` | NULLABLE | السنة |
| `billing_month` | `TINYINT UNSIGNED` | NULLABLE | الشهر (`1..12`) |
| `amount` | `DECIMAL(12,2)` | NOT NULL | المبلغ المسلّم للسطر |
| `is_active` | `BOOLEAN` | DEFAULT `true` | يصبح `false` عند العكس |
| `created_at` | `TIMESTAMP` | — | تاريخ الإنشاء |

### 18. `association_expenses`
**الوظيفة:** دفعات مصروفات الجمعية حسب البند والشهر المالي (يدعم الدفعات الجزئية والمرتبات الإجمالية).

| الحقل | النوع | القيود | الوصف |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | المعرف |
| `voucher_number` | `VARCHAR(50)` | UNIQUE, NOT NULL | رقم سند الصرف |
| `expense_category_id` | `BIGINT UNSIGNED` | FK → `expense_categories.id`, RESTRICT | البند |
| `payment_method_id` | `BIGINT UNSIGNED` | FK → `payment_methods.id`, RESTRICT | وسيلة الدفع |
| `billing_year` / `billing_month` | `SMALLINT`/`TINYINT` | NOT NULL | الفترة المالية التي يخصها المصروف |
| `payment_date` | `DATE` | NOT NULL | تاريخ الدفع الفعلي |
| `amount` | `DECIMAL(12,2)` | NOT NULL | مبلغ الدفعة |
| `is_overrun` | `BOOLEAN` | DEFAULT `false` | تجاوز المخصص الشهري |
| `overrun_approved_by` | `BIGINT UNSIGNED` | FK → `users.id`, RESTRICT, NULLABLE | معتمد التجاوز |
| `status` | `ENUM` | DEFAULT `'posted'` | `'posted'`, `'reversed'` |
| `reversed_expense_id` | `BIGINT UNSIGNED` | FK → `association_expenses.id`, RESTRICT, NULLABLE | مرجع الأصل عند العكس |
| `reversal_reason` | `TEXT` | NULLABLE | سبب العكس |
| `created_by` | `BIGINT UNSIGNED` | FK → `users.id`, RESTRICT | المسجِّل |
| `notes` | `TEXT` | NULLABLE | ملاحظات |
| `created_at` | `TIMESTAMP` | — | تاريخ الإنشاء |

### 19. `treasury_transactions`
**الوظيفة:** دفتر الخزنة الإضافي (Append-only) الذي يفصل أموال الأيتام المقيّدة عن أموال الجمعية المتاحة.

| الحقل | النوع | القيود | الوصف |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | المعرف |
| `direction` | `ENUM` | NOT NULL | `'in'`, `'out'` |
| `fund_bucket` | `ENUM` | NOT NULL | `'orphan_restricted'`, `'association_general'` |
| `transaction_type` | `ENUM` | NOT NULL | `'receipt'`, `'receipt_reversal'`, `'disbursement'`, `'disbursement_reversal'`, `'expense'`, `'expense_reversal'`, `'surplus_transfer'`, `'adjustment'` |
| `reference_type` | `VARCHAR(60)` | NOT NULL | اسم الكيان المصدر |
| `reference_id` | `BIGINT UNSIGNED` | NOT NULL | معرف السجل المصدر |
| `payment_method_id` | `BIGINT UNSIGNED` | FK → `payment_methods.id`, RESTRICT | وسيلة الدفع |
| `amount` | `DECIMAL(12,2)` | NOT NULL | قيمة الحركة الموجبة |
| `transaction_date` | `DATE` | NOT NULL | تاريخ الحركة الفعلي |
| `billing_year` / `billing_month` | `SMALLINT`/`TINYINT` | NULLABLE | الفترة المالية المرتبطة |
| `created_by` | `BIGINT UNSIGNED` | FK → `users.id`, RESTRICT | المستخدم المنفذ |
| `notes` | `TEXT` | NULLABLE | ملاحظات |
| `created_at` | `TIMESTAMP` | — | تاريخ الإنشاء |

### 20. `in_kind_aid_disbursements`
**الوظيفة:** توثيق صرف المساعدات العينية للأسرة أو اليتيم (بدون إدارة مخازن في v1).

| الحقل | النوع | القيود | الوصف |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | المعرف |
| `aid_type_id` | `BIGINT UNSIGNED` | FK → `in_kind_aid_types.id`, RESTRICT | نوع المساعدة |
| `family_id` | `BIGINT UNSIGNED` | FK → `families.id`, RESTRICT | الأسرة المستفيدة |
| `orphan_id` | `BIGINT UNSIGNED` | FK → `orphans.id`, RESTRICT, NULLABLE | يتيم محدد (اختياري) |
| `quantity` | `DECIMAL(10,2)` | NOT NULL | الكمية المصروفة |
| `disbursement_date` | `DATE` | NOT NULL | تاريخ الصرف |
| `created_by` | `BIGINT UNSIGNED` | FK → `users.id`, RESTRICT | الموظف المنفذ |
| `notes` | `TEXT` | NULLABLE | ملاحظات |
| `created_at` | `TIMESTAMP` | — | تاريخ الإنشاء |

### 21. `alerts`
**الوظيفة:** تنبيهات الانتقال العمري، انتهاء الكفالة، التأخر في السداد، وتجاوز المخصص الشهري.

| الحقل | النوع | القيود | الوصف |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | المعرف |
| `alert_type` | `ENUM` | NOT NULL | `'age_transition'`, `'sponsorship_end'`, `'overdue_payment'`, `'budget_overrun'` |
| `orphan_id` | `BIGINT UNSIGNED` | FK → `orphans.id`, RESTRICT, NULLABLE | اليتيم |
| `sponsorship_id` | `BIGINT UNSIGNED` | FK → `sponsorships.id`, RESTRICT, NULLABLE | الكفالة |
| `expense_category_id` | `BIGINT UNSIGNED` | FK → `expense_categories.id`, RESTRICT, NULLABLE | البند المالي |
| `title` | `VARCHAR(180)` | NOT NULL | عنوان التنبيه |
| `message` | `TEXT` | NOT NULL | تفاصيل التنبيه |
| `due_date` | `DATE` | NULLABLE | تاريخ الاستحقاق/الانتقال |
| `status` | `ENUM` | DEFAULT `'open'` | `'open'`, `'acknowledged'`, `'resolved'` |
| `created_at` / `updated_at` | `TIMESTAMP` | — | التواريخ |

### 22. `attachments`
**الوظيفة:** مراجع المرفقات الخاصة (الإيصالات الورقية الموقعة/المبصومة، الهويات، الموافقات).

| الحقل | النوع | القيود | الوصف |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | المعرف |
| `attachable_type` | `VARCHAR(80)` | NOT NULL | الكيان المرتبط |
| `attachable_id` | `BIGINT UNSIGNED` | NOT NULL | معرف السجل المرتبط |
| `original_name` | `VARCHAR(255)` | NOT NULL | اسم الملف المنظف |
| `storage_path` | `VARCHAR(500)` | NOT NULL | مسار التخزين الخاص |
| `mime_type` | `VARCHAR(100)` | NOT NULL | النوع الفعلي للملف |
| `size_bytes` | `BIGINT UNSIGNED` | NOT NULL | الحجم بالبايت |
| `uploaded_by` | `BIGINT UNSIGNED` | FK → `users.id`, RESTRICT | رافع الملف |
| `created_at` | `TIMESTAMP` | — | تاريخ الرفع |

### 23. `audit_logs`
**الوظيفة:** سجل تدقيق غير قابل للتعديل لجميع العمليات الإدارية والمالية الحساسة.

| الحقل | النوع | القيود | الوصف |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | المعرف |
| `user_id` | `BIGINT UNSIGNED` | FK → `users.id`, RESTRICT, NULLABLE | المستخدم المنفذ |
| `action` | `VARCHAR(80)` | NOT NULL | رمز العملية |
| `entity_type` | `VARCHAR(80)` | NOT NULL | الكيان المتأثر |
| `entity_id` | `BIGINT UNSIGNED` | NULLABLE | معرف السجل |
| `old_values` / `new_values` | `JSON` | NULLABLE | القيمة السابقة والجديدة (بدون أسرار) |
| `reason` | `TEXT` | NULLABLE | سبب التعديل/العكس |
| `ip_address` | `VARCHAR(45)` | NULLABLE | عنوان IP |
| `created_at` | `TIMESTAMP` | — | وقت الحدث |

### 24. `system_settings`
**الوظيفة:** إعدادات وسياسات الجمعية العامة خارج الكود.

| الحقل | النوع | القيود | الوصف |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK, AUTO_INCREMENT | المعرف |
| `key` | `VARCHAR(100)` | UNIQUE, NOT NULL | مفتاح الإعداد |
| `value` | `JSON` | NOT NULL | قيمة الإعداد |
| `description` | `VARCHAR(255)` | NULLABLE | الوصف |
| `updated_by` | `BIGINT UNSIGNED` | FK → `users.id`, RESTRICT, NULLABLE | آخر معدِّل |
| `updated_at` | `TIMESTAMP` | — | آخر تحديث |
