import { Link, useSearchParams } from 'react-router-dom';
import { useFakestoreProducts } from '../hooks/useFakestoreProducts';
import { useProductsPage } from '../hooks/useProductsPage';
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx';
import {
  NetworkError,
  TimeoutError,
  ClientError,
  ServerError,
  SIMULATION_SCENARIOS,
} from '../services/fakestoreApi';
import { useT } from '../i18n/LanguageContext.jsx';

// ─── Error banner ──────────────────────────────────────────────────────────────

function ErrorBanner({ error }) {
  const t = useT();
  const e = t.products.errors;
  let icon = '⚠️';
  let heading = e.generic;
  let detail = error?.message ?? e.genericDetail;
  let hint = null;

  if (error instanceof NetworkError) {
    icon = '📡';
    heading = e.network;
    hint = e.networkHint;
  } else if (error instanceof TimeoutError) {
    icon = '⏱️';
    heading = e.timeout;
    hint = e.timeoutHint;
  } else if (error instanceof ClientError) {
    icon = '🔍';
    heading = e.client(error.status);
  } else if (error instanceof ServerError) {
    icon = '🔧';
    heading = e.server(error.status);
    hint = e.serverHint;
  }

  return (
    <div className="max-w-xl mx-auto mt-16 p-6 rounded-xl border border-red-800 bg-red-950/30 text-center">
      <p className="text-4xl mb-3">{icon}</p>
      <h2 className="text-lg font-semibold text-red-300 mb-1">{heading}</h2>
      <p className="text-sm text-slate-400 mb-2">{detail}</p>
      {hint && <p className="text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

// ─── Product card ──────────────────────────────────────────────────────────────

function ProductCard({ product }) {
  return (
    <article className="bg-slate-900 rounded-xl border border-slate-800 hover:border-indigo-700 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-950/50 flex gap-4 p-4 items-start">
      <img
        src={product.image}
        alt={product.title}
        className="w-16 h-16 object-contain rounded-lg bg-white p-1 shrink-0"
        loading="lazy"
      />
      <div className="min-w-0 flex-1">
        <h2 className="text-sm font-semibold text-white leading-snug line-clamp-2 mb-1">
          {product.title}
        </h2>
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-xs px-2 py-0.5 rounded-md bg-indigo-950 text-indigo-300 border border-indigo-800 capitalize">
            {product.category}
          </span>
          <span className="text-xs text-slate-400 font-medium">
            ${product.price.toFixed(2)}
          </span>
          <span className="text-xs text-slate-500">
            ★ {product.rating.rate} ({product.rating.count})
          </span>
        </div>
      </div>
    </article>
  );
}

// ─── Simulation panel (Exercise 2 — Error Handling demo) ──────────────────────

function SimulationPanel({ active, onSelect }) {
  const scenarios = Object.entries(SIMULATION_SCENARIOS);
  return (
    <div className="mb-8 rounded-xl border border-amber-700/60 bg-amber-950/20 p-4">
      <div className="flex items-start justify-between gap-3 mb-3 flex-wrap">
        <div>
          <p className="text-amber-300 text-xs font-semibold uppercase tracking-widest mb-1">
            🧪 Error-handling simulator
          </p>
          <p className="text-slate-400 text-xs">
            Forzar una respuesta de error sin tocar la API real. Útil para QA y demos.
          </p>
        </div>
        {active && (
          <button
            type="button"
            onClick={() => onSelect(null)}
            className="text-xs px-3 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200"
          >
            ✕ Reset
          </button>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {scenarios.map(([key, { label }]) => {
          const isActive = active === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelect(key)}
              className={`text-xs px-2.5 py-1 rounded-md border transition-colors ${
                isActive
                  ? 'bg-amber-500 text-slate-950 border-amber-400 font-semibold'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-500 hover:text-amber-300'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function ProductsPage() {
  const { content } = useProductsPage();
  const [searchParams, setSearchParams] = useSearchParams();
  const simulate = searchParams.get('simulate');
  const showSimulator = searchParams.has('simulate') || searchParams.get('debug') === '1';

  const { products, loading, error } = useFakestoreProducts({ simulate });
  const t = useT();

  const handleSelectScenario = (key) => {
    const next = new URLSearchParams(searchParams);
    if (key) next.set('simulate', key);
    else next.delete('simulate');
    setSearchParams(next, { replace: true });
  };

  const title = content?.title ?? t.products.defaultTitle;
  const subtitle = content?.subtitle ?? t.products.defaultSubtitle;

  return (
    <div className="min-h-screen bg-slate-950 pt-24 pb-16 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">

        {/* Header — driven by Strapi */}
        <div className="mb-10 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 mb-6 transition-colors"
          >
            {t.products.back}
          </Link>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3">{title}</h1>
          <p className="text-slate-400 text-sm">{subtitle}</p>
        </div>

        {showSimulator && (
          <SimulationPanel active={simulate} onSelect={handleSelectScenario} />
        )}

        {/* Products */}
        {loading && <LoadingSpinner />}
        {!loading && error && <ErrorBanner error={error} />}
        {!loading && !error && (
          <>
            <p className="text-xs text-slate-500 mb-4">{t.products.found(products.length)}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
