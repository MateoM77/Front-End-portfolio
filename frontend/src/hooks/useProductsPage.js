import { useState, useEffect } from 'react';
import { getProductsPage } from '../services/api';
import { useLanguage } from '../i18n/LanguageContext.jsx';

export function useProductsPage() {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const { language } = useLanguage();

  useEffect(() => {
    setLoading(true);
    getProductsPage(language)
      .then(({ data }) => setContent(data.data))
      .catch(() => {
        // Strapi unavailable — the page component falls back to defaults
        setContent(null);
      })
      .finally(() => setLoading(false));
  }, [language]);

  return { content, loading };
}
