# Exercise 2 — Error Handling on the Products Page

This document describes how the **Products** page (`/products`) reacts to the
three families of runtime failures required by Exercise 2 — **5xx**, **4xx** and
**network/transport** errors — and how to reproduce each one without depending
on the real upstream API.

> File map for this exercise
> - Service layer: [frontend/src/services/fakestoreApi.js](frontend/src/services/fakestoreApi.js)
> - Hook: [frontend/src/hooks/useFakestoreProducts.js](frontend/src/hooks/useFakestoreProducts.js)
> - Page + error UI: [frontend/src/pages/ProductsPage.jsx](frontend/src/pages/ProductsPage.jsx)

---

## 1. Strategy in three layers

| Layer | Responsibility |
|---|---|
| **Service** (`fakestoreApi.js`) | Calls FakeStore API with Axios. Normalizes every failure into one of four **typed errors**: `NetworkError`, `TimeoutError`, `ClientError`, `ServerError`. Never lets a raw Axios error reach the UI. |
| **Hook** (`useFakestoreProducts.js`) | Exposes `{ products, loading, error }`. Catches the typed error and stores it in state. Optional `{ simulate }` option used by the demo. |
| **UI** (`ProductsPage.jsx → ErrorBanner`) | Renders a user-friendly banner with icon + heading + detail + hint, picking the copy based on the error subclass via `instanceof`. Copy is localized (ES/EN). |

This separation means the page never inspects HTTP status codes itself — it
only matches against the typed error classes. New error types can be added in
one place.

### 1.1 Typed errors

```js
// frontend/src/services/fakestoreApi.js
export class NetworkError extends Error { /* no response from server */ }
export class TimeoutError extends Error { /* request aborted by client */ }
export class ClientError  extends Error { status /* 4xx */ }
export class ServerError  extends Error { status /* 5xx */ }
```

The normalizer maps Axios behaviour to a class:

| Axios condition | Mapped to |
|---|---|
| `error.code === 'ECONNABORTED'` or message contains `timeout` | `TimeoutError` |
| `!error.response` (DNS / offline / CORS preflight block) | `NetworkError` |
| `status >= 500` | `ServerError(status)` |
| `status >= 400` | `ClientError(status)` |

---

## 2. How to reproduce each scenario

The page accepts a `?simulate=<scenario>` query parameter that short-circuits
the real fetch and forces the matching typed error. A visual **simulator
panel** appears at the top of `/products` whenever `?simulate=...` (or
`?debug=1`) is in the URL, so you can switch scenarios with one click.

Available scenarios:

| URL | Class | Status | Banner heading (ES / EN) |
|---|---|---|---|
| `/products?simulate=network` | `NetworkError` | — | "Sin conexión" / "No connection" |
| `/products?simulate=timeout` | `TimeoutError` | — | "La solicitud tardó demasiado" / "Request timed out" |
| `/products?simulate=400` | `ClientError` | 400 | "Error del cliente (400)" / "Client error (400)" |
| `/products?simulate=401` | `ClientError` | 401 | "Error del cliente (401)" / "Client error (401)" |
| `/products?simulate=403` | `ClientError` | 403 | "Error del cliente (403)" / "Client error (403)" |
| `/products?simulate=404` | `ClientError` | 404 | "Error del cliente (404)" / "Client error (404)" |
| `/products?simulate=429` | `ClientError` | 429 | "Error del cliente (429)" / "Client error (429)" |
| `/products?simulate=500` | `ServerError` | 500 | "Error del servidor (500)" / "Server error (500)" |
| `/products?simulate=502` | `ServerError` | 502 | "Error del servidor (502)" / "Server error (502)" |
| `/products?simulate=503` | `ServerError` | 503 | "Error del servidor (503)" / "Server error (503)" |

> The simulator only intercepts in the browser — production traffic to FakeStore
> is unaffected. To confirm there is no real network call, open DevTools →
> Network while a simulation is active.

You can also enable the panel without forcing an error using
`/products?debug=1`, then click any scenario.

---

## 3. Scenario-by-scenario behaviour

Every scenario follows the same lifecycle:

1. The hook sets `loading = true` and clears any previous error/products.
2. After ~400 ms (so the spinner is visible) the simulated promise rejects
   with the matching typed error.
3. `ProductsPage` swaps the spinner for the `<ErrorBanner>`.

### 3.1 Network failure — `NetworkError`

- **Trigger in production:** browser is offline, DNS lookup fails, CORS
  preflight is blocked, or the server refuses the TCP connection.
- **Detection rule:** Axios resolves with no `response` object.
- **UI rendered:**
  - Icon: 📡
  - Heading: "Sin conexión" / "No connection"
  - Detail: the error message ("Network error: unable to reach the server…")
  - Hint: "Verifica tu conexión a internet e intenta recargar la página."
- **Reproduce:** `/products?simulate=network` *or* in DevTools → Network →
  set throttling to **Offline** and reload.

### 3.2 Timeout — `TimeoutError`

- **Trigger in production:** the Axios client aborts after `timeout: 10000` ms
  because the server is slow or unreachable.
- **Detection rule:** `error.code === 'ECONNABORTED'`.
- **UI rendered:**
  - Icon: ⏱️
  - Heading: "La solicitud tardó demasiado" / "Request timed out"
  - Hint: "El servidor está tardando mucho. Inténtalo en un momento."
- **Reproduce:** `/products?simulate=timeout` *or* DevTools → Network throttling
  → **Slow 3G** with the Axios client tightened to a low timeout.

### 3.3 4xx — `ClientError`

- **Triggers in production:**
  - 400 — malformed query.
  - 401 / 403 — missing or invalid auth.
  - 404 — endpoint or resource removed.
  - 429 — rate-limit hit.
- **Detection rule:** `400 <= status < 500`.
- **UI rendered:**
  - Icon: 🔍
  - Heading: "Error del cliente (`<status>`)" / "Client error (`<status>`)"
  - Detail: friendly message resolved from a status→message map inside
    `ClientError` (e.g. "Access to this resource is forbidden." for 403).
  - No retry hint — these errors are typically caused by the request itself,
    not by a transient condition, so the user should change something
    (URL, credentials, etc.).
- **Reproduce:** `/products?simulate=404` (or 400 / 401 / 403 / 429).
  In a real environment you can confirm by hitting
  `https://fakestoreapi.com/products/does-not-exist`.

### 3.4 5xx — `ServerError`

- **Triggers in production:** upstream API outage, crash, gateway error,
  maintenance window.
- **Detection rule:** `status >= 500`.
- **UI rendered:**
  - Icon: 🔧
  - Heading: "Error del servidor (`<status>`)" / "Server error (`<status>`)"
  - Detail: "Server error (`<status>`). Please try again later."
  - Hint: "La API de FakeStore tiene problemas. Inténtalo más tarde."
- **Reproduce:** `/products?simulate=500` (or 502 / 503). For a real failure
  you can point the Axios `baseURL` to `https://httpstat.us` and call
  `/500` / `/503` etc.

### 3.5 Success path (control)

- **Reproduce:** open `/products` with no query string.
- **UI rendered:** product grid with the count line ("X productos encontrados"
  / "X products found").

---

## 4. UI contract

The banner component is intentionally minimal and accessible:

```jsx
<div className="rounded-xl border border-red-800 bg-red-950/30 text-center">
  <p>{icon}</p>
  <h2>{heading}</h2>
  <p>{detail}</p>
  {hint && <p>{hint}</p>}
</div>
```

- Color tokens (`red-800`, `red-950/30`) come from the design system and signal
  failure consistently across the app.
- Heading is an `<h2>` so screen readers announce it as the page's primary
  error region.
- Hints are optional and only shown for recoverable conditions
  (network/timeout/5xx).

---

## 5. Quick QA checklist

Run this list before shipping any change to the products data layer:

- [ ] `/products` → grid renders, no banner.
- [ ] `/products?simulate=network` → 📡 banner, no Network call in DevTools.
- [ ] `/products?simulate=timeout` → ⏱️ banner.
- [ ] `/products?simulate=404` → 🔍 banner with "(404)".
- [ ] `/products?simulate=500` → 🔧 banner with "(500)" + retry hint.
- [ ] Toggle language (🌐 EN/ES) while the banner is shown → copy switches
      without reload.
- [ ] Reset button in the simulator removes `?simulate` from the URL and the
      grid loads.

---

## 6. Files touched for this exercise

| File | Purpose |
|---|---|
| [frontend/src/services/fakestoreApi.js](frontend/src/services/fakestoreApi.js) | Typed errors, normalizer, `SIMULATION_SCENARIOS`, `simulateFetchProducts`. |
| [frontend/src/hooks/useFakestoreProducts.js](frontend/src/hooks/useFakestoreProducts.js) | Optional `{ simulate }` option routes the hook through the simulator. |
| [frontend/src/pages/ProductsPage.jsx](frontend/src/pages/ProductsPage.jsx) | `<ErrorBanner>` + `<SimulationPanel>` and `useSearchParams` wiring. |
| [frontend/src/i18n/translations.js](frontend/src/i18n/translations.js) | Localized copy for every banner state. |
