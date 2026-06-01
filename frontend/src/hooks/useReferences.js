import { useState, useEffect } from 'react';
import { getReferences } from '../services/api';
import { useLanguage } from '../i18n/LanguageContext.jsx';

export function useReferences() {
  const [references, setReferences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { language } = useLanguage();

  useEffect(() => {
    setLoading(true);
    getReferences(language)
      .then(({ data }) => setReferences(data.data))
      .catch(setError)
      .finally(() => setLoading(false));
  }, [language]);

  return { references, loading, error };
}
