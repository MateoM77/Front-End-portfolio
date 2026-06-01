import axios from 'axios';

// ─── Custom error types ────────────────────────────────────────────────────────

export class NetworkError extends Error {
  constructor() {
    super('Network error: unable to reach the server. Check your internet connection.');
    this.name = 'NetworkError';
  }
}

export class TimeoutError extends Error {
  constructor() {
    super('Request timed out. The server took too long to respond.');
    this.name = 'TimeoutError';
  }
}

export class ClientError extends Error {
  constructor(status) {
    const messages = {
      400: 'Bad request.',
      401: 'Unauthorized access.',
      403: 'Access to this resource is forbidden.',
      404: 'The requested resource was not found.',
      429: 'Too many requests. Please slow down.',
    };
    super(messages[status] ?? `Client error (${status}).`);
    this.name = 'ClientError';
    this.status = status;
  }
}

export class ServerError extends Error {
  constructor(status) {
    super(`Server error (${status}). Please try again later.`);
    this.name = 'ServerError';
    this.status = status;
  }
}

// ─── Axios instance ────────────────────────────────────────────────────────────

const fakestoreClient = axios.create({
  baseURL: 'https://fakestoreapi.com',
  timeout: 10000,
});

// ─── Error normalizer ──────────────────────────────────────────────────────────

function normalizeError(error) {
  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
      return new TimeoutError();
    }
    if (!error.response) {
      // No response means a network-level failure (DNS, no internet, CORS preflight block, etc.)
      return new NetworkError();
    }
    const { status } = error.response;
    if (status >= 500) return new ServerError(status);
    if (status >= 400) return new ClientError(status);
  }
  return error;
}

// ─── Public API ────────────────────────────────────────────────────────────────

/**
 * Fetch all products from the FakeStore API.
 * @returns {Promise<Array>}
 * @throws {NetworkError | TimeoutError | ClientError | ServerError}
 */
export async function fetchProducts() {
  try {
    const { data } = await fakestoreClient.get('/products');
    return data;
  } catch (error) {
    throw normalizeError(error);
  }
}

/**
 * Fetch a single product by ID from the FakeStore API.
 * @param {number} id
 * @returns {Promise<Object>}
 * @throws {NetworkError | TimeoutError | ClientError | ServerError}
 */
export async function fetchProductById(id) {
  try {
    const { data } = await fakestoreClient.get(`/products/${id}`);
    return data;
  } catch (error) {
    throw normalizeError(error);
  }
}

// ─── Simulation helpers (Exercise 2 — Error Handling demo) ─────────────────────

/**
 * Simulated scenarios available via ?simulate=<scenario> on the Products page.
 * The keys are kept short so the URL is easy to type during the demo.
 */
export const SIMULATION_SCENARIOS = {
  network: { label: 'Network failure',  error: () => new NetworkError() },
  timeout: { label: 'Request timeout',  error: () => new TimeoutError() },
  '400':   { label: '400 Bad Request',  error: () => new ClientError(400) },
  '401':   { label: '401 Unauthorized', error: () => new ClientError(401) },
  '403':   { label: '403 Forbidden',    error: () => new ClientError(403) },
  '404':   { label: '404 Not Found',    error: () => new ClientError(404) },
  '429':   { label: '429 Too Many',     error: () => new ClientError(429) },
  '500':   { label: '500 Server Error', error: () => new ServerError(500) },
  '502':   { label: '502 Bad Gateway',  error: () => new ServerError(502) },
  '503':   { label: '503 Unavailable',  error: () => new ServerError(503) },
};

/**
 * Resolve a simulated fetch for the demo. Returns a Promise that rejects with
 * the matching normalized error after a small delay (so the UI shows the
 * loading state first). If the scenario is unknown, falls back to a real fetch.
 *
 * @param {string} scenario — key of SIMULATION_SCENARIOS
 * @param {number} [delayMs=400]
 */
export function simulateFetchProducts(scenario, delayMs = 400) {
  const entry = SIMULATION_SCENARIOS[scenario];
  if (!entry) return fetchProducts();
  return new Promise((_, reject) => {
    setTimeout(() => reject(entry.error()), delayMs);
  });
}
