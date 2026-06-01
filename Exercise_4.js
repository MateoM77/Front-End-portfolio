/* =============================================================================
 * Exercise 4 — Refactorización de `getUser` (Legacy → Producción)
 * -----------------------------------------------------------------------------
 * Rol asumido:  Ingeniero de Software Senior, especialista en refactorización
 *               de JavaScript moderno (ES2022+).
 * Objetivo:     Llevar una función legacy a un estándar limpio, predecible,
 *               testeable y listo para producción, manteniendo el contrato
 *               público (recibir un id y obtener un usuario).
 * =============================================================================
 *
 *  1. CÓDIGO ORIGINAL
 *  ------------------
 *      function getUser(d){ return
 *      fetch("https://jsonplaceholder.typicode.com/users/"+d)
 *        .then(x=>x.json()).then(j=>console.log(j)) }
 *
 *
 *  2. DIAGNÓSTICO — qué está mal y por qué
 *  ---------------------------------------
 *  #   Problema                                            Riesgo
 *  --  --------------------------------------------------  ----------------------------------------
 *  1   `return` con salto de línea antes de `fetch`.       Bug silencioso: ASI inserta `;` y la
 *                                                          función devuelve `undefined`.
 *  2   Nombres opacos (`d`, `x`, `j`).                     Ilegible; costo de mantenimiento alto.
 *  3   Concatenación de string con la URL.                 Vulnerable a path injection
 *                                                          (OWASP A03).
 *  4   Sin validación de entrada.                          Llamadas a `/users/undefined`.
 *  5   Sin chequeo de `response.ok`.                       4xx/5xx tratados como éxito (fetch no
 *                                                          rechaza en errores HTTP).
 *  6   `console.log` dentro del flujo de datos.            Side-effect oculto, no reusable,
 *                                                          imposible de testear sin spies.
 *  7   Sin `.catch` / `try/catch`.                         Unhandled promise rejection.
 *  8   Sin timeout / cancelación.                          Requests colgados bloquean recursos.
 *  9   URL hardcodeada dentro de la función.               Difícil de cambiar de entorno y testear.
 *  10  Sin tipos / JSDoc.                                  El consumidor adivina el contrato.
 *  11  Formato roto.                                       Linters fallarían; señal de código no
 *                                                          revisado.
 *
 *
 *  3. PLAN DE REFACTOR (decisiones explícitas)
 *  -------------------------------------------
 *   1. Reemplazar `.then` chain por `async/await`.
 *   2. Renombrar `d → userId`, `j → user`. Variables que se leen como prosa.
 *   3. Construir la URL con `URL` + `encodeURIComponent` → previene path-injection.
 *   4. Validar la entrada: número entero positivo (o string que lo represente).
 *   5. Chequear `response.ok`; lanzar errores tipados.
 *   6. Eliminar `console.log`: la función devuelve el usuario; el caller decide.
 *   7. `AbortController` con timeout configurable (default 10 s).
 *   8. Inyectar `baseUrl`, `fetchImpl`, `signal` → testeable y multi-entorno.
 *   9. JSDoc completo para autocompletado en VS Code sin migrar a TS.
 *  10. Una sola responsabilidad: obtener el usuario, nada más.
 *
 * ========================================================================== */


// ─── Constantes ──────────────────────────────────────────────────────────────

/** Endpoint por defecto. Sobrescribible vía opción `baseUrl`. */
const DEFAULT_BASE_URL = 'https://jsonplaceholder.typicode.com';

/** Timeout por defecto en milisegundos. */
const DEFAULT_TIMEOUT_MS = 10_000;


// ─── Errores tipados ─────────────────────────────────────────────────────────
//
// Permiten al caller discriminar el tipo de fallo con `instanceof` en vez de
// parsear mensajes de error (anti-patrón frágil).

export class HttpError extends Error {
  /**
   * @param {number} status — Código HTTP devuelto por el servidor.
   * @param {string} url    — URL solicitada (útil para logs/telemetría).
   */
  constructor(status, url) {
    super(`HTTP ${status} fetching ${url}`);
    this.name = 'HttpError';
    this.status = status;
    this.url = url;
  }
}

export class NetworkError extends Error {
  /** @param {unknown} cause — Error original de `fetch` (DNS, offline, CORS). */
  constructor(cause) {
    super('Network error: unable to reach the server.');
    this.name = 'NetworkError';
    this.cause = cause;
  }
}

export class TimeoutError extends Error {
  /** @param {number} timeoutMs — Timeout configurado al momento del abort. */
  constructor(timeoutMs) {
    super(`Request aborted after ${timeoutMs} ms.`);
    this.name = 'TimeoutError';
    this.timeoutMs = timeoutMs;
  }
}


// ─── Validación de entrada ───────────────────────────────────────────────────

/**
 * Acepta `number` entero positivo o `string` que lo represente.
 * Lanza `TypeError` descriptivo para entradas inválidas.
 *
 * @param {unknown} userId
 * @returns {string} userId saneado y url-encoded, listo para concatenar al path.
 * @throws  {TypeError}
 */
function normalizeUserId(userId) {
  if (userId === null || userId === undefined || userId === '') {
    throw new TypeError('getUser: "userId" is required.');
  }
  const asNumber = Number(userId);
  if (!Number.isInteger(asNumber) || asNumber <= 0) {
    throw new TypeError(
      `getUser: "userId" must be a positive integer. Received: ${String(userId)}`,
    );
  }
  return encodeURIComponent(asNumber);
}


// ─── API pública ─────────────────────────────────────────────────────────────

/**
 * Obtiene un usuario por id desde la API de usuarios.
 *
 * @param {number|string} userId — Id positivo del usuario.
 * @param {Object} [options]
 * @param {string}        [options.baseUrl=DEFAULT_BASE_URL]
 * @param {number}        [options.timeoutMs=DEFAULT_TIMEOUT_MS]
 * @param {AbortSignal}   [options.signal]     — Para cancelar desde el caller.
 * @param {typeof fetch}  [options.fetchImpl=fetch] — Inyectable para tests.
 * @returns {Promise<Object>} Usuario tal como lo devuelve el endpoint.
 *
 * @throws {TypeError}    — userId inválido.
 * @throws {HttpError}    — respuestas 4xx / 5xx.
 * @throws {NetworkError} — fallo de red (DNS, offline, CORS).
 * @throws {TimeoutError} — superado `timeoutMs`.
 *
 * @example
 *   const user = await getUser(1);
 *   console.log(user.name);
 */
export async function getUser(userId, options = {}) {
  const {
    baseUrl = DEFAULT_BASE_URL,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    signal: externalSignal,
    fetchImpl = fetch,
  } = options;

  const safeId = normalizeUserId(userId);
  const url = new URL(`/users/${safeId}`, baseUrl).toString();

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  // Si el caller pasa su propio signal, lo encadenamos al controller interno
  // para que el abort externo también cancele el request.
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', () => controller.abort(), { once: true });
    }
  }

  try {
    const response = await fetchImpl(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) throw new HttpError(response.status, url);

    return await response.json();
  } catch (error) {
    if (error.name === 'AbortError') throw new TimeoutError(timeoutMs);
    if (error instanceof HttpError) throw error;
    if (error instanceof TypeError && /fetch/i.test(error.message)) {
      throw new NetworkError(error);
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}


/* =============================================================================
 *  4. USO RECOMENDADO EN EL CALLER
 *  -------------------------------
 *
 *      import { getUser, HttpError, NetworkError, TimeoutError } from './Exercise_4.js';
 *
 *      async function showUser(id) {
 *        try {
 *          const user = await getUser(id, { timeoutMs: 5_000 });
 *          renderUser(user);
 *        } catch (error) {
 *          if (error instanceof HttpError && error.status === 404) showNotFound();
 *          else if (error instanceof NetworkError) showOfflineBanner();
 *          else if (error instanceof TimeoutError) showRetryPrompt();
 *          else { reportToObservability(error); showGenericError(); }
 *        }
 *      }
 *
 *  Observa que `console.log` desaparece: la función ya no decide qué hacer con
 *  el dato; el caller lo renderiza, lo loguea o lo descarta.
 *
 *
 *  5. TABLA ANTES / DESPUÉS
 *  ------------------------
 *  Aspecto              Original                          Refactor
 *  -------------------  --------------------------------  ----------------------------------------
 *  Retorno              `undefined` (bug por ASI)         `Promise<User>`
 *  Manejo de errores    Inexistente                       3 errores tipados + `try/catch`
 *  Validación           Ninguna                           `normalizeUserId()` con `TypeError`
 *  Seguridad de URL     Concatenación cruda               `URL` + `encodeURIComponent`
 *  Cancelación/timeout  No                                `AbortController` + `timeoutMs`
 *  Testeabilidad        Acoplado a `fetch` y `console`    `fetchImpl` y `baseUrl` inyectables
 *  Documentación        Ninguna                           JSDoc completo con `@throws`/`@example`
 *  Estilo               Una línea ilegible                Formato Prettier, nombres expresivos
 *  Side-effects         `console.log` interno             Función pura respecto a I/O lateral
 *
 *
 *  6. CÓMO LO TESTEARÍA (Vitest, sin red real)
 *  -------------------------------------------
 *
 *      import { describe, it, expect, vi } from 'vitest';
 *      import { getUser, HttpError, TimeoutError } from './Exercise_4.js';
 *
 *      const ok = (body) => new Response(JSON.stringify(body), {
 *        status: 200, headers: { 'Content-Type': 'application/json' },
 *      });
 *
 *      describe('getUser', () => {
 *        it('happy path', async () => {
 *          const fetchImpl = vi.fn().mockResolvedValue(ok({ id: 1, name: 'Ada' }));
 *          await expect(getUser(1, { fetchImpl })).resolves.toEqual({ id: 1, name: 'Ada' });
 *        });
 *
 *        it('rechaza con TypeError si el id es inválido', async () => {
 *          await expect(getUser('abc')).rejects.toBeInstanceOf(TypeError);
 *          await expect(getUser(-1)).rejects.toBeInstanceOf(TypeError);
 *          await expect(getUser(null)).rejects.toBeInstanceOf(TypeError);
 *        });
 *
 *        it('lanza HttpError en 404', async () => {
 *          const fetchImpl = vi.fn().mockResolvedValue(new Response('', { status: 404 }));
 *          await expect(getUser(999, { fetchImpl })).rejects.toMatchObject({
 *            name: 'HttpError', status: 404,
 *          });
 *        });
 *
 *        it('lanza TimeoutError al exceder timeoutMs', async () => {
 *          const fetchImpl = (url, { signal }) => new Promise((_, reject) => {
 *            signal.addEventListener('abort', () =>
 *              reject(Object.assign(new Error(), { name: 'AbortError' })));
 *          });
 *          await expect(getUser(1, { fetchImpl, timeoutMs: 10 }))
 *            .rejects.toBeInstanceOf(TimeoutError);
 *        });
 *      });
 *
 *
 *  7. CHECKLIST DE "LISTO PARA PRODUCCIÓN"
 *  ---------------------------------------
 *  [x] Contrato explícito (entradas, salidas, errores).
 *  [x] Sin variables globales ni side-effects ocultos.
 *  [x] Resiliente a red lenta, caída y respuestas HTTP malas.
 *  [x] Cancelable desde el caller.
 *  [x] Testeable sin tocar la red.
 *  [x] Compatible con SSR (no usa `window`).
 *  [x] Sin secretos ni URLs duplicadas hardcodeadas.
 *  [x] Documentado para autocompletado de IDE.
 *  [x] Cumple ESLint estándar (formato, naming, complejidad ciclomática baja).
 *
 *
 *  8. MEJORAS FUTURAS (no incluidas para evitar sobre-ingeniería)
 *  --------------------------------------------------------------
 *  - Reintentos exponenciales con jitter para `NetworkError` y 5xx idempotentes.
 *  - Cache en memoria (`Map` con TTL) si el mismo `userId` se solicita repetidamente.
 *  - Migrar a TypeScript para garantizar el contrato en compile-time.
 *  - Instrumentación de telemetría (OpenTelemetry): latencia, status, tipo de error.
 *  - Validación de schema de la respuesta con `zod` para detectar drift del backend.
 * ========================================================================== */
