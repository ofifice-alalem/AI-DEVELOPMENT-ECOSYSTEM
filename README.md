# AI-DEVELOPMENT-ECOSYSTEM

A reusable documentation framework, shared UI design system (**MIRAGE**), and execution workflow for building production software with AI coding agents—without coupling engineering standards to any specific language or backend framework.

## Repository Structure

```text
AI-DEVELOPMENT-ECOSYSTEM/
├── AGENTS.md                 # Single entry point routing agents to required context
├── FRAMEWORK/                # Fixed, tech-agnostic engineering rules & workflows
│   ├── AI_RULES.md           # Context loading, scope limits, compliance, done criteria
│   ├── CORE/                 # Engineering, data/security, testing & docs standards
│   ├── WORKFLOWS/            # ANALYZE, EXECUTE, REVIEW, RECOVERY procedures
│   └── TEMPLATES/            # PROJECT_BRIEF and PHASE_SPEC templates
├── DESIGN_SYSTEM/            # Shared visual identity and reusable UI components
│   ├── DOCUMENTATION/        # MIRAGE design guidelines, catalog, usage rules
│   └── PACKAGES/REACT/       # Token-driven React component library + live catalog
└── PROJECT/                  # Project-specific documentation (swapped per project)
    ├── PROJECT.md            # Scope, roles, stack summary
    ├── BUSINESS_RULES.md     # Domain invariants and worked scenarios
    ├── ARCHITECTURE.md       # Stack-native layout, boundaries, ADR log
    ├── DATABASE.md           # Topologically ordered schema (PK before FK)
    ├── API_CONTRACT.md       # Active for decoupled APIs; NOT APPLICABLE for monoliths
    ├── ROADMAP.md            # Dependency map and phase status
    └── phases/               # Per-phase SPEC.md files with checkable Execution Slices
```

## Core Principles

1. **Minimal context loading:** Agents start from `AGENTS.md` and read only the files needed for the current operation (`ANALYZE`, `EXECUTE`, `REVIEW`, or `RECOVERY`).
2. **Tech-agnostic standards:** `FRAMEWORK/` defines universal engineering, security, and testing rules. Stack-specific choices live strictly inside `PROJECT/ARCHITECTURE.md`.
3. **Reusable visual identity:** `DESIGN_SYSTEM/` ships a single token-driven React component library (MIRAGE) with Light/Dark modes and RTL support so new projects inherit consistent UI out of the box.
4. **Controlled incremental delivery:** Phases are broken into checkable `Execution Slices` inside `SPEC.md`. Analysis never auto-triggers execution, and a slice is checked off only after tests and regression checks pass.

## Starting a New Project

1. Create a dedicated repository for the new product and copy `AGENTS.md`, `FRAMEWORK/`, `DESIGN_SYSTEM/`, and `PROJECT/` into it.
2. Replace the contents of `PROJECT/` with the new project's brief, business rules, architecture, database schema, roadmap, and phase specs.
3. Review and mark the target phase `SPEC.md` as `APPROVED` before running implementation.
4. Drive work slice by slice using the standard prompt:

```text
Start from AGENTS.md and follow FRAMEWORK/WORKFLOWS/[OPERATION].md.

Operation: [ANALYZE | EXECUTE | REVIEW | RECOVERY]
Phase: [PHASE_ID]
Slice: [SLICE_ID]
Objective / Issue: [OPTIONAL]

Stay strictly within this operation and slice.
Do not modify code during ANALYZE or REVIEW unless explicitly requested.
Do not start the next slice automatically.
```

## Previewing the Design System Catalog

To run the interactive React component catalog locally:

```bash
cd DESIGN_SYSTEM/PACKAGES/REACT
npm install
npm run dev
```

Open `http://127.0.0.1:5175/` to inspect all components across Light/Dark modes, `Modern (0px)` / `Legacy` themes, and approved accent presets.

---

# النسخة العربية — منظومة التطوير بالذكاء الاصطناعي

إطار توثيق قابل لإعادة الاستخدام، ونظام تصميم واجهات موحّد (**MIRAGE**)، وآلية تنفيذ مرحلية لبناء المشاريع البرمجية مع وكلاء الذكاء الاصطناعي دون تقييد المعايير الهندسية بلغة برمجة أو إطار عمل محدد.

## هيكلة المستودع

- **`AGENTS.md`:** نقطة الدخول الوحيدة التي توجّه الوكيل إلى أقل مجموعة ملفات مطلوبة حسب نوع العملية.
- **`FRAMEWORK/`:** قواعد هندسية ثابتة ومستقلة عن التقنية:
  - `AI_RULES.md`: قواعد إدارة السياق، حدود النطاق، الالتزام بالتصميم، وشروط الاكتمال.
  - `CORE/`: المبادئ الهندسية، سلامة البيانات والأمان، ومعايير الاختبار والتوثيق.
  - `WORKFLOWS/`: إجراءات `ANALYZE` و`EXECUTE` و`REVIEW` و`RECOVERY`.
  - `TEMPLATES/`: قوالب `PROJECT_BRIEF` و`PHASE_SPEC`.
- **`DESIGN_SYSTEM/`:** الهوية البصرية الموحدة للشركة ومكتبة مكونات React المبنية بالكامل على المتغيرات (Tokens) مع دعم الوضعين الفاتح والداكن واتجاه RTL.
- **`PROJECT/`:** توثيق المشروع الفعلي فقط (الجزء الوحيد الذي يتغير من مشروع إلى آخر): ملخص المشروع، قواعد العمل، المعمارية، قاعدة البيانات المرتبة طوبولوجياً، عقد الـ API الاختياري، خارطة الطريق، ومواصفات المراحل `SPEC.md`.

## المبادئ الأساسية

1. **تحميل السياق بقدر الحاجة:** يبدأ الوكيل من `AGENTS.md` ويقرأ فقط الملفات اللازمة للعملية الحالية دون تشتيت.
2. **معايير مستقلة عن التقنية:** يضع `FRAMEWORK/` القواعد الهندسية العامة، بينما تُكتب قرارات التقنية وبنية المجلدات حصراً داخل `PROJECT/ARCHITECTURE.md`.
3. **هوية بصرية موحدة:** يوفر `DESIGN_SYSTEM/` مكتبة مكونات جاهزة وموحدة لتبدأ المشاريع الجديدة من مستوى متقدم دون إعادة تصميم الواجهات.
4. **تنفيذ تدريجي منضبط:** تُقسَّم المراحل الكبيرة إلى شرائح تنفيذ (`Execution Slices`) قابلة للتتبع؛ لا يؤدي التحليل تلقائياً إلى التنفيذ، ولا تُغلق أي شريحة إلا بعد التحقق الفعلي ونجاح الاختبارات.

## خطوات بدء مشروع جديد

1. أنشئ مستودعاً مستقلاً للمشروع الجديد وانسخ إليه مجلدات `AGENTS.md` و`FRAMEWORK/` و`DESIGN_SYSTEM/` و`PROJECT/`.
2. استبدل محتوى `PROJECT/` بملفات المشروع الجديد (التعريف، قواعد العمل، المعمارية، الجداول، خارطة الطريق، ومواصفات المراحل).
3. راجع مواصفات المرحلة المستهدفة وحوّل حالتها في `SPEC.md` إلى `APPROVED` قبل بدء التنفيذ.
4. نفّذ العمل شريحة تلو الأخرى باستخدام قالب التشغيل الموحد المذكور أعلاه (مع تحديد `Operation` و`Phase` و`Slice`).

## معاينة مكتبة مكونات نظام التصميم

لتشغيل معرض مكونات React التفاعلي محلياً:

```bash
cd DESIGN_SYSTEM/PACKAGES/REACT
npm install
npm run dev
```

ثم افتح `http://127.0.0.1:5175/` لمعاينة جميع المكونات في الوضعين الفاتح والداكن، وتجربة ثيم `Modern (0px)` و`Legacy`، وألوان الهوية المعتمدة.
