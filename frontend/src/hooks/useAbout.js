import { useState, useEffect } from 'react';
import { getAbout } from '../services/api';
import { useLanguage } from '../i18n/LanguageContext.jsx';

export function useAbout() {
  const [about, setAbout] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { language } = useLanguage();

  useEffect(() => {
    setLoading(true);
    getAbout(language)
      .then(({ data }) => setAbout(data.data))
      .catch(setError)
      .finally(() => setLoading(false));
  }, [language]);

  return { about, loading, error };
}
