# Personal Creative Portfolio — Sura Tech Technical Test

A full-stack personal portfolio built with **Strapi v5** (backend) and **React 18** (frontend).

---

## Project Structure

```
.
├── backend/          # Strapi v5 — REST API (TypeScript, SQLite)
│   └── src/
│       └── api/
│           ├── about/        # Single type: personal info
│           ├── project/      # Collection: portfolio projects
│           ├── skill/        # Collection: technical skills
│           └── experience/   # Collection: work experience
└── frontend/         # React 18 + Vite SPA
    └── src/
        ├── components/
        │   ├── layout/       # Header, Footer, Layout
        │   ├── sections/     # Hero, About, Skills, Projects, Experience, Contact
        │   └── ui/           # ProjectCard, SkillBadge, SectionTitle, LoadingSpinner
        ├── hooks/            # useProjects, useAbout, useSkills
        ├── pages/            # Home, ProjectDetail
        ├── services/         # Axios API client
        └── __tests__/        # Unit tests (Vitest + RTL)
```

---

## Getting Started

### Backend (Strapi)

```powershell
cd backend
npm install
npm run develop
```

- Opens at `http://localhost:1337`
- First run: create an admin account at `http://localhost:1337/admin`

#### Seed initial content (recommended)

The repo ships with `seed-data.tar.gz` at the project root — a Strapi export containing all content types, entries (About, Projects, Skills, Experience, References, Products Page), uploaded images, and public role permissions. Import it once so you don't have to recreate everything by hand:

```powershell
cd backend
npm run strapi -- import -- --file ../seed-data.tar.gz
```

Confirm with `y` when prompted (the import will overwrite existing data). After it finishes, restart `npm run develop` and the API will respond at `/api/projects`, `/api/about`, etc. with the seeded content. Public `find`/`findOne` permissions are included in the seed, so no manual permission setup is required.

> If you prefer to start empty: skip the import and add content manually via the admin panel, then enable Settings → Roles → Public → `find`/`findOne` for each content type.

#### Re-export your own content

After editing content in the admin panel you can refresh the seed file:

```powershell
cd backend
npm run strapi -- export -- --no-encrypt --file ../seed-data
```

### Frontend (React)

```powershell
cd frontend
npm run dev
```

- Opens at `http://localhost:5173`
- Reads `VITE_STRAPI_URL` from `frontend/.env` (defaults to `http://localhost:1337`)
- Falls back to placeholder data if the API is unreachable

---

## Running Tests

```powershell
cd frontend
npm test
```

7 unit tests for `ProjectCard` — all covering render logic, conditional links, image/placeholder behavior.

---

## Tech Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Backend API | Strapi v5 (TypeScript, SQLite)      |
| Frontend    | React 18 + Vite 6                   |
| Styling     | Tailwind CSS v3 (mobile-first)      |
| Routing     | React Router v6                     |
| Animations  | Framer Motion                       |
| HTTP        | Axios                               |
| Testing     | Vitest + React Testing Library      |

---

## Architecture Decisions

- **Mobile-first**: Every component is styled with Tailwind's `sm:` / `md:` / `lg:` breakpoints starting from mobile.
- **Fallback data**: All sections display placeholder content when Strapi is not running — the UI is always functional.
- **Flat Strapi v5 response**: Unlike v4's `{ attributes: {} }` wrapper, v5 returns fields at the top level. All hooks and components handle this directly.
- **Single-page scroll**: The home page is a vertically scrolled single-page app. React Router is used for the `/projects/:id` detail route.
- **Co-located hooks**: Each data source has its own focused hook (`useProjects`, `useAbout`, `useSkills`) — no shared global state.

---

## How AI (GitHub Copilot) Contributed

This project was built with GitHub Copilot as a coding pair. Concrete contributions:

1. **Project scaffolding** — Copilot generated the initial directory layout, `package.json` dependencies, Vite and Tailwind configs, and the Strapi content type schemas, eliminating repetitive boilerplate.

2. **Component structure** — Section components (Hero, About, Skills, Projects, Experience, Contact) were drafted by Copilot with proper Tailwind responsive classes, then reviewed and refined for consistency and mobile-first correctness.

3. **API layer** — The Axios service and custom hooks were generated following a clear pattern (fetch → set state → loading/error), ensuring all three states are handled in every component.

4. **Strapi v5 migration** — When Strapi v4 failed on Node 22, Copilot identified the compatibility issue, suggested upgrading to v5, and updated all frontend data access to use v5's flat response format (removing `.attributes` wrappers) — catching a cross-cutting change across 8+ files without missing instances.

5. **Unit tests** — Copilot generated the `ProjectCard` test suite covering 7 distinct cases (title, description, tags, conditional links, image vs. placeholder) using React Testing Library best practices.

6. **Decision review** — Throughout, Copilot surfaced tradeoffs (e.g., v4 vs v5, TypeScript vs JS for Strapi API files, fallback data strategy) and made them explicit rather than silently choosing.

The human role was: directing requirements, reviewing generated code, validating design decisions, and correcting the v5 TypeScript file format when CommonJS was initially used.

---

## Exercise 2 — API Integration + Error Handling

### What was built

A `/products` page that fetches product data from the public [FakeStore API](https://fakestoreapi.com/products) and displays a list of product titles (+ category, price, rating). The page header (title and subtitle) is managed through Strapi, following the same CMS-driven pattern as Exercise 1.

### New files

| File | Purpose |
|------|---------|
| `backend/src/api/products-page/` | Strapi `singleType` — stores the page title and subtitle |
| `frontend/src/services/fakestoreApi.js` | FakeStore API client with layered error handling |
| `frontend/src/hooks/useFakestoreProducts.js` | Hook that calls `fetchProducts()` and exposes `{ products, loading, error }` |
| `frontend/src/hooks/useProductsPage.js` | Hook that fetches the page header content from Strapi |
| `frontend/src/pages/ProductsPage.jsx` | Products page component |

### Error handling strategy

`fakestoreApi.js` maps every Axios failure to a specific typed error class before it reaches the UI:

| Error class | Trigger | User message |
|---|---|---|
| `NetworkError` | No `error.response` (DNS failure, no internet, CORS) | "No connection" |
| `TimeoutError` | `ECONNABORTED` or message contains "timeout" | "Request timed out" |
| `ClientError` | HTTP 4xx (400, 401, 403, 404, 429…) | Status-specific message |
| `ServerError` | HTTP 5xx | "Server error (5xx)" |

The `ErrorBanner` component in `ProductsPage.jsx` uses `instanceof` to render the appropriate icon, heading, and recovery hint for each class.

### Strapi content setup (after running the backend)

1. In Strapi Admin → Settings → Roles → Public: enable `find` for **Products-page**.
2. In Content Manager → Products Page: fill in the `title` and `subtitle` fields and save.

If Strapi is unreachable, the page falls back to static defaults ("Products" / "Products fetched from FakeStore API.") — the external API still works independently.

### How AI (GitHub Copilot) contributed to Exercise 2

1. **Error taxonomy design** — Copilot proposed the four-class hierarchy (`NetworkError`, `TimeoutError`, `ClientError`, `ServerError`) after being asked to "implement detailed error handling for 5xx, 4xx, and network errors". The key design decision surfaced was separating network-level failures (no `error.response`) from HTTP-level errors (has `error.response`), which maps directly to how Axios behaves.

2. **Strapi single type scaffold** — Copilot generated the four Strapi files (`schema.json`, `controller`, `route`, `service`) by pattern-matching against the existing `about` single type, keeping the structure consistent with the rest of the backend.

3. **Graceful degradation** — Copilot suggested that the `useProductsPage` hook should swallow Strapi errors silently (instead of propagating them), so a Strapi outage never blocks the FakeStore product listing. This keeps the two data sources independent.

4. **Component decomposition** — `ProductsPage.jsx` was split into three focused pieces: `ErrorBanner` (error display), `ProductCard` (single product rendering), and the default export `ProductsPage` (orchestration + Strapi header). Copilot suggested this split to avoid a monolithic component and keep each piece testable independently.

5. **instanceof error dispatch** — Copilot chose `instanceof` checks over string comparison on `error.name` for the `ErrorBanner` switch logic, which is more robust against minification and sub-classing.
