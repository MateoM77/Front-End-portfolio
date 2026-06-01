# COPILOT.md

Behavioral guidelines for this frontend technical test project (Sura Tech).
These rules reduce common AI-assisted coding mistakes and keep the codebase clean and evaluable.

Tradeoff: These guidelines bias toward clarity and correctness over speed. For trivial tasks, use judgment.

---

## 1. Think Before Coding

Don't assume. Don't hide confusion. Surface tradeoffs.

Before implementing:

- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them — don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

This is a technical test — correctness and reasoning matter more than volume of output.

---

## 2. Simplicity First

Minimum code that solves the problem. Nothing speculative.

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for scenarios that can't happen.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: *"Would a senior frontend engineer say this is overcomplicated?"* If yes, simplify.

---

## 3. Surgical Changes

Touch only what you must. Clean up only your own mess.

When editing existing code:

- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it — don't delete it.

When your changes create orphans:

- Remove imports/variables/components that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: every changed line should trace directly to the requirement.

---

## 4. Frontend-Specific Rules

### Components
- One responsibility per component. If it needs a comment to explain what it does, consider splitting it.
- Props should be typed explicitly. No `any`.
- Avoid prop drilling beyond two levels — use context or state management where appropriate.
- Default exports for page-level components; named exports for reusable ones.

### Styling
- Match the design system or existing styling approach (CSS Modules / Tailwind / styled-components — pick one and stay consistent).
- No inline styles unless truly dynamic.
- Use semantic HTML elements (`<button>`, `<nav>`, `<section>`, etc.) over generic `<div>` stacks.

### State Management
- Local state first (`useState`, `useSignal`, etc.). Lift only when necessary.
- Don't add a global store for data that only one component needs.

### Fetching & Side Effects
- Co-locate data fetching logic with the component that owns it, unless sharing is explicitly required.
- Handle loading and error states. Don't render empty UI silently.

### Performance
- Don't memoize prematurely. Add `useMemo`/`useCallback` only when there's a measured reason.
- Lazy-load routes and heavy components where it makes sense.

---

## 5. Goal-Driven Execution

Define success criteria. Loop until verified.

Transform tasks into verifiable goals:

- "Add a form" → "Form submits valid data and shows errors for invalid inputs"
- "Fetch and display list" → "List renders correctly, loading state shows while fetching, error state handles failure"
- "Fix the bug" → "Reproduce it, identify root cause, fix it, verify the scenario no longer fails"

For multi-step tasks, state a brief plan:

1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]

---

## 6. Project Context

| Field         | Value                                              |
|---------------|----------------------------------------------------|
| Project type  | Frontend technical test — Personal Creative Portfolio |
| Company       | Sura Tech                                          |
| Backend       | Strapi v5 (TypeScript, SQLite)                     |
| Frontend      | React 18 + Vite + Tailwind CSS v3                  |
| Routing       | React Router v6                                    |
| HTTP client   | Axios                                              |
| Animations    | Framer Motion                                      |
| Test runner   | Vitest + React Testing Library                     |
| Package mgr   | npm                                                |
| Node required | 18–22                                              |

---

These guidelines are working if: diffs are clean and minimal, components are readable without explanation, and questions come before implementation rather than after mistakes.
