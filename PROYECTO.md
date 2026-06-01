# Personal Creative Portfolio — Documentación del proyecto

Prueba técnica para **Sura Tech** (perfil con manejo de CMS).
Cubre Exercise 1 (UI responsive con Strapi + React) y Exercise 2 (integración con Fake Store API + manejo de errores).

---

## 1. Resumen ejecutivo

Construí un **portafolio personal full-stack** que se administra completamente desde un CMS headless. El backend es **Strapi v5** (TypeScript, SQLite) y expone una API REST con seis content types internacionalizados. El frontend es una **SPA en React 18 + Vite + Tailwind CSS v3**, mobile-first, que consume la API de Strapi y, en una sección adicional, la API pública de [Fake Store](https://fakestoreapi.com/products) con un manejo de errores tipado por capas. El repositorio incluye un seed (`seed-data.tar.gz`) para que cualquier evaluador tenga contenido real en menos de un minuto.

---

## 2. Cumplimiento de los ejercicios

### Exercise 1 — Responsive UI Component

- [x] **Backend Strapi v4+** → implementado en **Strapi v5.47** con TypeScript.
- [x] **Frontend React v18+** consumiendo la API → React 18 + Vite 6.
- [x] **Mobile-first y responsive** → Tailwind con breakpoints `sm:` / `md:` / `lg:` aplicados desde la base.
- [x] **Clean code y buena arquitectura** → separación por capas (`services` / `hooks` / `components/{layout,sections,ui}` / `pages`).
- [x] **Estructura de componentes, estilos y un test unitario** → `ProjectCard` con 7 casos en Vitest + RTL.
- [x] **Explicación del aporte de la IA** → secciones 3 y 4 de este documento.

### Exercise 2 — API Integration + Error Handling

- [x] **Servicio para listar productos** → [frontend/src/services/fakestoreApi.js](frontend/src/services/fakestoreApi.js).
- [x] **Manejo detallado de 5xx, 4xx y red** → clases tipadas `NetworkError`, `TimeoutError`, `ClientError`, `ServerError`.
- [x] **Página que lista productos + contenido editorial desde Strapi** → [frontend/src/pages/ProductsPage.jsx](frontend/src/pages/ProductsPage.jsx) más el single type `products-page`.
- [x] **Documentación del aporte de la IA** → ver sección 3.
- [x] **Extra:** simulador de errores por query string (`/products?simulate=500`, `network`, `timeout`, etc.) documentado en [EXERCISE_2_ERROR_HANDLING.md](EXERCISE_2_ERROR_HANDLING.md).

---

## 3. Cómo la IA (GitHub Copilot / Claude) ayudó en el desarrollo

Usé a la IA como **par de programación**, no como autopiloto. Estos fueron los aportes concretos:

- **Scaffolding inicial:** generación de `package.json`, configs de Vite, Tailwind y PostCSS, y de los `schema.json` de los content types de Strapi.
- **Modelado de contenido:** propuestas iniciales de campos para `project`, `skill`, `experience`, `about`, `reference` y `products-page`, que después refiné.
- **Borrador de componentes React:** las secciones `Hero`, `About`, `Skills`, `Projects`, `Experience`, `References` y `Contact` partieron de un primer draft con clases Tailwind responsive.
- **Capa de datos:** patrón uniforme `fetch → loading → data | error` en todos los hooks (`useProjects`, `useAbout`, `useSkills`, `useExperience`, `useReferences`, `useProductsPage`, `useFakestoreProducts`).
- **Servicio de Fake Store API:** taxonomía de errores con cuatro clases (`NetworkError`, `TimeoutError`, `ClientError`, `ServerError`) y normalizador que mapea condiciones de Axios a cada clase.
- **Tests unitarios:** suite de `ProjectCard` con 7 casos (título, descripción, tags, link condicional, imagen vs placeholder) siguiendo buenas prácticas de RTL.
- **Migración v4 → v5:** cuando Strapi v4 falló en Node 22, la IA detectó la incompatibilidad, propuso subir a v5 y aplicó el cambio transversal de eliminar el wrapper `.attributes` en más de 8 archivos sin perder ningún caso.
- **Internacionalización:** habilitación del plugin i18n a nivel de schema (`pluginOptions.i18n.localized`) y consumo desde el frontend con `?locale=`.
- **Documentación:** drafts iniciales del `README.md`, `EXERCISE_2_ERROR_HANDLING.md` y `STRAPI_I18N.md`.

---

## 4. Cómo corregí y validé a la IA

La parte humana del trabajo fue **dirigir, revisar y corregir**. Tres ejemplos concretos:

**a) Respuesta plana de Strapi v5.** La IA inicialmente generó hooks que leían `item.attributes.title` (formato v4). Lo corregí a `item.title` porque **Strapi v5 devuelve campos planos**, sin el wrapper `attributes`. Este cambio quedó documentado en `COPILOT.md` como convención del proyecto para evitar la regresión.

**b) Tailwind no mobile-first.** En algunos componentes la IA propuso clases tipo `lg:flex md:block flex-col` empezando por el breakpoint grande. Las reescribí en orden ascendente (`flex flex-col md:flex-row lg:gap-12`) para respetar el enfoque mobile-first exigido por el ejercicio.

**c) Manejo incompleto de errores en Axios.** El primer draft del servicio de Fake Store solo manejaba `error.response`. Forcé separar **errores de red (`!error.response`)** de **errores HTTP (con `error.response`)**, porque Axios se comporta distinto en cada caso. De ahí nació la jerarquía de clases tipadas que usa el `ErrorBanner` con `instanceof`.

Otras correcciones recurrentes: eliminar abstracciones especulativas (helpers de un solo uso), reemplazar comentarios obvios, validar formularios solo en frontera (no en cada componente intermedio) y rechazar dependencias innecesarias.

---

## 5. Cómo configuré archivos `.md` para optimizar el uso de IA

Para que GitHub Copilot Chat (y cualquier otra IA) tuviera contexto sin que yo lo repitiera en cada prompt, agregué cuatro documentos de soporte en la raíz:

| Archivo | Rol |
|---|---|
| [README.md](README.md) | Setup ejecutable: comandos, seed, decisiones técnicas. Es lo primero que la IA lee. |
| [COPILOT.md](COPILOT.md) | Convenciones del proyecto (Strapi v5 plano, Tailwind mobile-first, simplicidad, cambios quirúrgicos). Funciona como "system prompt" implícito. |
| [STRAPI_I18N.md](STRAPI_I18N.md) | Guía operativa de i18n: qué campos se traducen, cómo crear las locales `es`/`en`, cómo se consume desde el frontend. |
| [EXERCISE_2_ERROR_HANDLING.md](EXERCISE_2_ERROR_HANDLING.md) | Estrategia de manejo de errores, tabla de simulación y comportamiento esperado por escenario. |

Beneficios medibles:

- **Menos alucinaciones**: al declarar que estamos en Strapi v5 y que la respuesta es plana, la IA dejó de generar accesos a `.attributes`.
- **Iteraciones más cortas**: la IA ya sabe qué comandos correr (`npm run develop`, `npm test`, `strapi export`), qué stack se usa y cómo nombrar archivos.
- **Consistencia entre sesiones**: cualquier ventana de Copilot abre con el mismo set de reglas; no dependo de mi memoria.
- **Documentación viva**: estos archivos sirven al evaluador humano y al asistente de IA con el mismo esfuerzo.

---

## 6. Administración del CMS (Strapi) — énfasis para el rol

Esta sección demuestra el **manejo del CMS** que es el foco del rol.

### 6.1 Modelado de contenido

Decidí la cardinalidad de cada content type según su semántica:

- **Single types**: `about` y `products-page`. Son páginas únicas con campos editoriales; tener una sola entrada evita errores de "¿cuál es la oficial?".
- **Collection types**: `project`, `skill`, `experience`, `reference`. Son listas que crecen con el tiempo y necesitan orden, filtrado y publicación independiente.
- **Campos tipados estrictamente**: `string`, `text` (rich), `media`, `enumeration` (categorías de skills), `boolean` (`featured`, `current`), `integer` (`order`), `date` (rangos de experiencia), `json` (`tech_stack`).
- **Relaciones**: minimizadas a propósito en el dominio actual; el contenido del portafolio es plano y eso simplifica permisos y caching.

### 6.2 Internacionalización (i18n)

Strapi v5 trae el plugin **i18n** preinstalado. Lo activé a dos niveles:

- A **nivel de content type** con `"pluginOptions": { "i18n": { "localized": true } }`.
- A **nivel de campo**, solo en lo que tiene sentido traducir (`title`, `description`, `bio`, `name`...). Las URLs, emails, fechas, JSON e integers se dejan **compartidos** entre locales para evitar duplicar mantenimiento.

Locales configurados: **Español (`es`)** como default y **Inglés (`en`)** como secundario. El frontend consume `?locale=<es|en>` automáticamente desde [LanguageContext.jsx](frontend/src/i18n/LanguageContext.jsx), persistiendo la preferencia en `localStorage`. Detalle completo en [STRAPI_I18N.md](STRAPI_I18N.md).

### 6.3 Roles y permisos

- **Rol Public**: con permisos `find` y `findOne` habilitados solo en los content types consumidos por el frontend. Nada más.
- **Rol Authenticated**: queda para una futura zona privada (no usado en esta entrega).
- **Buenas prácticas listas para escalar**: crear un rol **Editor** con permisos de lectura/escritura limitados al Content Manager (sin Settings ni Users & Permissions), y usar **API Tokens** de solo lectura para clientes externos. La separación rol vs token permite revocar accesos sin tocar usuarios.
- Los permisos del rol Public quedaron **dentro del seed** (`seed-data.tar.gz`), así que al importar no hay que reconfigurarlos a mano.

### 6.4 Gestión de contenido

- **Draft & Publish** activo: cualquier edición puede revisarse en borrador antes de publicarse, lo que habilita un flujo editorial real.
- **Content Manager**: los selectores de locale y de estado (Draft/Published) están siempre visibles, lo que reduce errores de publicación.
- **Workflows futuros**: Strapi v5 soporta Review Workflows (en EE) para añadir etapas tipo `Draft → In review → Ready → Published` si el equipo crece.

### 6.5 Media Library (multimedia)

- Subida de imágenes desde el admin con **organización por carpetas**.
- Strapi genera automáticamente **formatos responsivos** (`thumbnail`, `small`, `medium`, `large`) que el frontend puede consumir según el viewport.
- Los uploads se almacenan en `backend/public/uploads/` y se exportan junto con el contenido en el `seed-data.tar.gz`, así que las imágenes viajan con el repo.
- En producción se recomienda mover este storage a un proveedor externo (S3, Cloudinary) cambiando solo el provider en `config/plugins.ts`.

### 6.6 Backups y portabilidad

Usé los comandos oficiales de Strapi para empacar todo el estado del CMS:

```powershell
cd backend
npm run strapi -- export -- --no-encrypt --file ../seed-data
```

Esto genera `seed-data.tar.gz` (~2.3 MB) con **schemas, entradas, links, configuración, permisos y uploads**. El comando inverso restaura todo en otro entorno:

```powershell
cd backend
npm run strapi -- import -- --file ../seed-data.tar.gz
```

Esto convierte a Strapi en algo casi declarativo: el repo carga su propio estado.

### 6.7 Extensibilidad

Strapi expone tres puntos de extensión que ya están preparados en el proyecto:

- **Lifecycle hooks** en `src/api/<type>/content-types/<type>/lifecycles.ts` (validación o side effects al crear/actualizar).
- **Policies y middlewares** en `src/policies` / `src/middlewares` (rate-limit, auth custom).
- **Custom controllers/services** sobreescribiendo los generados por el factory.

---

## 7. Pruebas (testing)

La prueba unitaria se enfocó en `ProjectCard` porque concentra varias decisiones de UI sensibles: render condicional de imagen vs placeholder, tags dinámicos, link a detalle solo si existe `id`, y truncado de descripción.

Comando:

```powershell
cd frontend
npm test
```

Stack: **Vitest** (runner) + **React Testing Library** (assertions sobre el DOM accesible) + **jsdom**. Se cubren 7 casos en [frontend/src/__tests__/ProjectCard.test.jsx](frontend/src/__tests__/ProjectCard.test.jsx).

---

## 8. Simulación y manejo de errores (Exercise 2)

### 8.1 Errores cubiertos

| Categoría | Clase tipada | Disparador |
|---|---|---|
| Red / sin conexión | `NetworkError` | `!error.response` (offline, DNS, CORS) |
| Timeout | `TimeoutError` | `error.code === 'ECONNABORTED'` |
| 4xx | `ClientError` | 400, 401, 403, 404, 429 |
| 5xx | `ServerError` | 500, 502, 503 |

### 8.2 Cómo se simulan

- **Por URL** (sin tocar código): `/products?simulate=500`, `?simulate=network`, `?simulate=timeout`, `?simulate=404`, etc. Un panel visual aparece en la página al detectar `?simulate=` o `?debug=1`.
- **Apagando Strapi**: el header de la página (`products-page`) cae a defaults estáticos sin romper el listado.
- **DevTools → Network → Offline / Slow 3G**: reproduce `NetworkError` y `TimeoutError` reales.
- **URL inválida**: cambiando temporalmente la base URL en `fakestoreApi.js` se obtiene un error de DNS real.

### 8.3 UX del error

Cada error renderiza un `ErrorBanner` con **icono, título, detalle y hint de recuperación**, todo localizado en español e inglés. El selector se hace con `instanceof` (más robusto que comparar strings de `error.name`), siguiendo el patrón documentado en [EXERCISE_2_ERROR_HANDLING.md](EXERCISE_2_ERROR_HANDLING.md).

---

## 9. Apoyo en imágenes durante el desarrollo

Las imágenes fueron una herramienta concreta de productividad, no decoración:

- **Mockups → JSX**: capturas de referencias visuales pegadas en el chat de Copilot, pidiendo el `JSX + Tailwind` equivalente como punto de partida.
- **Errores → diagnóstico**: screenshots de la consola del navegador o del Network tab para que la IA propusiera causas y fixes sin tener que copiar stacks largos.
- **Admin de Strapi → documentación**: capturas del Content Manager, configuración de roles, Media Library e i18n.

Convención propuesta para organizarlas en el repo:

```
docs/
  screenshots/
    01-admin-content-types.png
    02-admin-roles-public.png
    03-admin-media-library.png
    04-admin-i18n-locales.png
    05-frontend-home-mobile.png
    06-frontend-products-error-500.png
```

Nomenclatura `NN-area-detalle.png` para mantener orden cronológico y temático.

---

## 10. Decisiones técnicas clave

- **Strapi v5 sobre v4**: compatibilidad con Node 22 y respuesta plana (menos código en el cliente).
- **SQLite local**: cero fricción de setup; en producción se cambia a Postgres editando `config/database.ts` y variables de entorno.
- **Vite + React 18**: HMR rápido y bundle pequeño.
- **Tailwind v3 mobile-first**: utilidades atómicas, sin CSS muerto.
- **Axios + clases de error tipadas**: separación clara entre red e HTTP.
- **Hooks por recurso** (`useProjects`, `useAbout`, ...): sin store global; cada hook se prueba y se entiende solo.
- **Fallback data en cada sección**: la UI nunca queda vacía si Strapi cae.
- **Seed empaquetado en el repo**: portabilidad total del contenido.

---

## 11. Cómo correr el proyecto

```powershell
# 1. Backend (Strapi)
cd backend
npm install
npm run strapi -- import -- --file ../seed-data.tar.gz   # carga contenido + permisos
npm run develop                                          # http://localhost:1337

# 2. Frontend (React)
cd ../frontend
npm install
npm run dev                                              # http://localhost:5173

# 3. Tests
npm test
```

En el primer arranque del backend, Strapi pide crear un usuario admin en `http://localhost:1337/admin`. El seed ya trae permisos públicos, así que el frontend funciona sin configuración adicional.

---

## 12. Conclusión orientada al rol

Esta entrega demuestra, en un solo proyecto, las habilidades que el rol exige:

- **Administración de CMS headless** con modelado consciente (single vs collection), **i18n**, **roles y permisos**, **Draft & Publish**, **Media Library** y **portabilidad vía export/import**.
- **Integración de APIs externas** con manejo de errores en capas (servicio → hook → UI).
- **Frontend responsive mobile-first** con arquitectura limpia y pruebas unitarias.
- **Trabajo asistido por IA con criterio**: la IA acelera, pero las decisiones de modelado, UX y arquitectura las tomo y las valido yo, apoyado por archivos `.md` que mantienen al asistente alineado con el proyecto.

---

## 13. Próximos pasos (opcional)

- Deploy del backend (Render / Railway) con Postgres y storage de uploads en S3 o Cloudinary.
- Crear un rol **Editor** con permisos limitados al Content Manager.
- Añadir tests de integración con **Playwright** para los flujos `/`, `/projects/:id` y `/products`.
- CI en GitHub Actions: lint + tests + build en cada PR.
- Cache HTTP (SWR o React Query) si el catálogo crece.
