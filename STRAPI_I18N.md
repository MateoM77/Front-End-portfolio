# Strapi i18n — Setup & Workflow

This portfolio uses **Strapi v5's built-in i18n plugin** to deliver content in
Spanish (default) and English. The frontend automatically requests the locale
that matches the active language toggle (🌐 button in the header).

> Strapi v5 ships with the i18n plugin pre-installed. No `npm install` step is
> required.

---

## 1. What is localized

Localization is enabled **at the content type level** and on the **text fields**
that carry user-facing copy. Technical fields (URLs, dates, emails, JSON,
booleans, integers) stay non-localized — they share one value across all
locales, which avoids duplicate maintenance.

| Content type | Localized fields | Shared fields |
|---|---|---|
| `about` (single type) | `name`, `title`, `bio`, `location`, `Pais` | `email`, `github_url`, `linkedin_url`, `avatar` |
| `experience` | `role`, `company`, `description` | `start_date`, `end_date`, `current` |
| `project` | `title`, `short_description`, `description` | `image`, `tech_stack`, `github_url`, `live_url`, `featured`, `order` |
| `skill` | `name` | `category`, `level` |
| `products-page` (single type) | `title`, `subtitle` | — |
| `reference` | `position`, `relationship` | `full_name`, `company`, `email`, `phone`, `order` |

The schema flag responsible for this is:

```jsonc
// content-types/<type>/schema.json
{
  "pluginOptions": {
    "i18n": { "localized": true }          // ← enables the type
  },
  "attributes": {
    "title": {
      "type": "string",
      "pluginOptions": {
        "i18n": { "localized": true }      // ← enables this field
      }
    },
    "github_url": { "type": "string" }     // ← shared across locales
  }
}
```

All schemas in this repository already declare these flags. Restarting Strapi
in `develop` mode is enough to apply them.

---

## 2. One-time configuration in the admin panel

1. Start the backend: `cd backend; npm run develop`.
2. Open `http://localhost:1337/admin` and log in.
3. **Settings → Global settings → Internationalization**
   - Confirm that **Spanish (es)** exists and is marked as the **default
     locale**. If it doesn't, click **Add new locale**, pick *Spanish (es)*,
     toggle **Set as default**, save.
   - Click **Add new locale**, pick *English (en)* (do **not** mark it as
     default), save.
4. **Settings → Users & Permissions Plugin → Roles → Public**
   - For every content type used by the frontend (`about`, `experience`,
     `project`, `skill`, `products-page`, `reference`) enable `find` and
     `findOne`. The locale filter is part of the same endpoint, so no extra
     permission is needed.

You only need to do this once per environment.

---

## 3. Authoring translated content

In **Content Manager**:

1. Open any localized entry (e.g. *About*).
2. Use the **Locales** selector in the top-right corner to pick **Spanish
   (es)** and fill in the Spanish copy. Save.
3. Switch the same selector to **English (en)**. Strapi creates a sibling
   entry with the shared (non-localized) fields pre-filled. Translate the
   localized fields. Save.
4. Repeat for the other entries.

> ⚠️ If you forget to create the English version, requests with `?locale=en`
> will return an empty `data` and the frontend will fall through to its built-in
> fallbacks (the static dictionary in
> [frontend/src/i18n/translations.js](frontend/src/i18n/translations.js)). This
> is intentional so the site still works while translations are in progress.

---

## 4. How the frontend consumes the locale

- The active language lives in
  [frontend/src/i18n/LanguageContext.jsx](frontend/src/i18n/LanguageContext.jsx)
  and is persisted to `localStorage` (`portfolio.lang`).
- Every Strapi-backed service in
  [frontend/src/services/api.js](frontend/src/services/api.js) accepts a
  `locale` argument and appends `?locale=<es|en>` to the request via a small
  `withLocale()` helper.
- Hooks (`useAbout`, `useSkills`, `useProjects`, `useReferences`,
  `useProductsPage`) read the language from `useLanguage()` and list it in
  their `useEffect` dependency array, so toggling the 🌐 button **re-fetches**
  the data in the new locale automatically. No page reload needed.
- The same applies to `Experience.jsx` and `ProjectDetail.jsx` which fetch
  directly.

Example trace when the user clicks 🌐 EN:

```
[click] toggleLanguage()
  └─ language: 'es' → 'en'
       └─ useEffect deps changed in every Strapi hook
             ├─ GET /api/about?populate=*&locale=en
             ├─ GET /api/skills?...&locale=en
             ├─ GET /api/projects?...&locale=en
             ├─ GET /api/experiences?...&locale=en
             └─ GET /api/references?...&locale=en
```

---

## 5. Adding a new locale later (e.g. Portuguese)

1. Add it in **Settings → Internationalization → Add new locale**.
2. Translate every localized entry in the Content Manager.
3. In the frontend, add a new key in
   [frontend/src/i18n/translations.js](frontend/src/i18n/translations.js)
   (e.g. `pt`) with the static UI strings and register it in `LANGUAGES`.
4. Add a button option in [Header.jsx](frontend/src/components/layout/Header.jsx)
   or convert the toggle into a dropdown.

No schema change is needed — every existing localized field will accept the
new locale automatically.

---

## 6. Files involved

| File | Role |
|---|---|
| `backend/src/api/*/content-types/*/schema.json` | Declares `pluginOptions.i18n.localized` per type & field. |
| [frontend/src/services/api.js](frontend/src/services/api.js) | `withLocale()` helper + locale-aware getters. |
| [frontend/src/hooks/useAbout.js](frontend/src/hooks/useAbout.js), [useSkills.js](frontend/src/hooks/useSkills.js), [useProjects.js](frontend/src/hooks/useProjects.js), [useProductsPage.js](frontend/src/hooks/useProductsPage.js), [useReferences.js](frontend/src/hooks/useReferences.js) | Subscribe to language changes. |
| [frontend/src/components/sections/Experience.jsx](frontend/src/components/sections/Experience.jsx) | Direct fetch, locale-aware. |
| [frontend/src/pages/ProjectDetail.jsx](frontend/src/pages/ProjectDetail.jsx) | Direct fetch, locale-aware. |
| [frontend/src/i18n/LanguageContext.jsx](frontend/src/i18n/LanguageContext.jsx) | Exposes `language`, `toggleLanguage`, `t`. |
| [frontend/src/i18n/translations.js](frontend/src/i18n/translations.js) | Static UI dictionary (acts as fallback when CMS copy is missing). |
