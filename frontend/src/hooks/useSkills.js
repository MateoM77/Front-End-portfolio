import { useState, useEffect } from 'react';
import { getSkills } from '../services/api';
import { useLanguage } from '../i18n/LanguageContext.jsx';

export function useSkills() {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { language } = useLanguage();

  useEffect(() => {
    setLoading(true);
    getSkills(language)
      .then(({ data }) => setSkills(data.data))
      .catch(setError)
      .finally(() => setLoading(false));
  }, [language]);

  const grouped = skills.reduce((acc, skill) => {
    const category = skill.category || 'other';
    if (!acc[category]) acc[category] = [];
    acc[category].push(skill);
    return acc;
  }, {});

  return { skills, grouped, loading, error };
}
