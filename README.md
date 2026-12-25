# Kanban Board | Task Manager

A Trello-style Kanban board built with **TypeScript** and **localStorage**.
Three columns (To Do / In Progress / Completed), full CRUD, no framework, no build step needed to run it.

---

## How to run it

1. Unzip the folder.
2. Double-click **index.html**.

That is all. It runs from `file://` with no server, because the TypeScript is compiled into plain
JavaScript files in `dist/` and loaded with normal `<script>` tags.

---

## Project structure

```
kanban-task-manager/
├── index.html          the page: header, modal form, board container
├── css/styles.css      all the styling (plain CSS, no framework)
├── src/                the TypeScript source  <-- this is the assignment
│   ├── types.ts        Task interface, TaskStatus / Priority types, constants
│   ├── icons.ts        inline SVG icons
│   ├── dom.ts          typed getElementById helper + escapeHtml
│   ├── storage.ts      StorageService<T>: typed wrapper around localStorage
│   ├── store.ts        TaskStore: the data and the CRUD operations
│   ├── format.ts       date helpers (due date, overdue, "2h ago")
│   ├── renderer.ts     BoardRenderer: turns tasks into HTML
│   └── app.ts          KanbanApp: form, buttons, validation, notifications
├── dist/               the compiled JavaScript (what index.html loads)
├── tsconfig.json       strict TypeScript settings
└── package.json
```

Data lives in `localStorage` under the key `kanban-tasks`.

---

## How to recompile after editing the .ts files

```bash
npm install      # installs TypeScript (once)
npx tsc          # compiles src/*.ts -> dist/*.js
npx tsc --watch  # optional: recompile on every save
```

Then refresh `index.html`. `npm run build` does the same thing as `npx tsc`.

**Important:** the sources use no `import` / `export`. Each file is a plain script, and `index.html`
loads them in dependency order (`types` → `icons` → `dom` → `storage` → `store` → `format` →
`renderer` → `app`). That is what makes `file://` work: browsers block ES modules on `file://`,
but normal scripts are fine.

---

## شرح بالعربي (لو الدكتور سألك)

**١. الـ Interfaces — شكل البيانات**
في `types.ts` عرّفنا `interface Task` وده بيوصف شكل التاسك الواحدة بالظبط:
`id`, `title`, `description`, `status`, `priority`, `dueDate`, `createdAt`.
لو كتبت اسم خاصية غلط أو نسيت واحدة، TypeScript بيطلع إيرور قبل ما تشغّل أي حاجة.

**٢. الـ Union Types — القيم المسموحة**
`type TaskStatus = 'todo' | 'in-progress' | 'completed'` معناها إن العمود ميقبلش غير التلات قيم دول.
كده مستحيل تكتب `status: 'done'` بالغلط، ومستحيل تنقل تاسك لعمود مش موجود.
ونفس الحكاية في `Priority = 'low' | 'medium' | 'high'`.

**٣. الدوال المكتوبة (Typed functions)**
كل دالة معلوم نوع المدخلات ونوع الناتج، مثال:
`getByStatus(status: TaskStatus): Task[]` — مدخلها حالة واحدة، وناتجها مصفوفة تاسكات.
و`add(draft: TaskDraft): Task` بترجّع التاسك الجديدة كاملة بعد ما الـ store ولّد لها `id` و`createdAt`.

**٤. Generics — الكود اللي بيشتغل مع أي نوع**
- `StorageService<T>`: نفس الكلاس بيخزّن `Task[]` أو أي حاجة تانية، والـ `T` هو اللي بيحدد النوع.
- `getRequiredElement<T extends HTMLElement>(id, type)`: بترجّع `HTMLInputElement` لما تطلبها
  `HTMLInputElement`، فمش محتاج أي `as` cast في كل مكان.

**٥. Type Guards — التحقق وقت التشغيل**
`isTaskStatus(value): value is TaskStatus` بتاخد `string` (زي اللي جاي من `dataset`) وبتقول
للمترجم إنها `TaskStatus` بعد ما تتأكد فعلاً. من غيرها كان هيتطلب `as TaskStatus`.

**٦. فين الـ strictness بيبان؟**
`tsconfig.json` فيه `"strict": true`، ومعناها:
- `strictNullChecks`: `findById` بترجّع `Task | undefined`، فلازم تتأكد `if (task === undefined) return;`
  قبل ما تستخدمها. الكود مش هيكومپايل لو نسيت.
- `noImplicitAny`: أي متغير أو باراميتر من غير نوع = إيرور.
- `noUnusedLocals` / `noImplicitReturns`: مفيش متغيرات مش مستخدمة، وكل مسار في الدالة بيرجّع قيمة.

**٧. `readonly` و `as const`**
`getAll(): readonly Task[]` معناها أي حد بره الـ store يقدر يقرأ بس، ومينفعش يعمل `push` على المصفوفة.
و`LIMITS` و `TIMING` معمولين `as const` فقيمهم ثابتة ومينفعش تتغير بالغلط.

**٨. الفصل بين البيانات والواجهة**
- `TaskStore` = البيانات + CRUD + الحفظ في localStorage. مش عارف حاجة عن الـ DOM.
- `BoardRenderer` = بيقرأ من الـ store ويرسم HTML. مش بيغيّر بيانات.
- `KanbanApp` = المتحكم: بيسمع للأحداث (submit, click, Escape) وينادي على الاتنين.

عشان كده أي تعديل في مكان واحد مش بيكسر الباقي، وده اللي بيسهّل شرح الكود.

---

## Features

- Create, edit, delete tasks (CRUD).
- Three columns; move a task with the To Do / Start / Complete buttons.
- Priority (low / medium / high) with a coloured badge.
- Optional due date, with **Overdue** and **Due Soon** (within 2 days) badges.
- Form validation: title required (3–100 characters), due date cannot be in the past,
  description up to 500 characters with a live counter.
- Success toast after adding or editing.
- Everything saved in `localStorage`, so it survives a reload.
- Responsive: one column on mobile, three on desktop.
- Task titles are HTML-escaped, so typing `<b>hi</b>` shows text, not markup.
