import { useState, useEffect } from 'react';
import { fetchProducts, simulateFetchProducts } from '../services/fakestoreApi';

/**
 * @param {Object} [options]
 * @param {string|null} [options.simulate] — when set, returns a simulated error
 *   instead of hitting the real API. See SIMULATION_SCENARIOS.
 */
export function useFakestoreProducts({ simulate = null } = {}) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    setProducts([]);

    const request = simulate ? simulateFetchProducts(simulate) : fetchProducts();

    request
      .then(setProducts)
      .catch(setError)
      .finally(() => setLoading(false));
  }, [simulate]);

  return { products, loading, error };
}
