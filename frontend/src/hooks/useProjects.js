import { useState, useEffect } from 'react';
import { getProjects } from '../services/api';
import { useLanguage } from '../i18n/LanguageContext.jsx';

export function useProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { language } = useLanguage();

  useEffect(() => {
    setLoading(true);
    getProjects(language)
      .then(({ data }) => setProjects(data.data))
      .catch(setError)
      .finally(() => setLoading(false));
  }, [language]);

  return { projects, loading, error };
}
