import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getExperiences } from '../../services/api.js';
import SectionTitle from '../ui/SectionTitle.jsx';
import LoadingSpinner from '../ui/LoadingSpinner.jsx';
import { useLanguage, useT } from '../../i18n/LanguageContext.jsx';

const FALLBACK = [
  {
    id: 1,
    role: 'Frontend Developer',
    company: 'Tech Company',
    start_date: '2022-01',
    end_date: null,
    current: true,
    description: 'Building scalable React applications and design systems.',
  },
  {
    id: 2,
    role: 'Junior Developer',
    company: 'Startup Inc.',
    start_date: '2020-06',
    end_date: '2021-12',
    current: false,
    description: 'Developed and maintained full-stack features using React and Node.js.',
  },
];

function formatDate(dateStr, locale, presentLabel) {
  if (!dateStr) return presentLabel;
  const [year, month] = dateStr.split('-');
  return new Date(parseInt(year), parseInt(month) - 1).toLocaleDateString(locale, {
    month: 'short',
    year: 'numeric',
  });
}

export default function Experience() {
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const t = useT();
  const { language } = useLanguage();

  useEffect(() => {
    setLoading(true);
    getExperiences(language)
      .then(({ data }) => setExperiences(data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [language]);

  const display = experiences.length > 0 ? experiences : FALLBACK;

  return (
    <section id="experience" className="py-24 bg-slate-900/50 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">
        <SectionTitle title={t.experience.title} subtitle={t.experience.subtitle} />

        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="relative">
            <div className="absolute left-4 top-0 bottom-0 w-px bg-slate-700 hidden sm:block" />
            <div className="flex flex-col gap-6">
              {display.map((exp, i) => (
                <TimelineItem key={exp.id} exp={exp} delay={i * 0.1} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function TimelineItem({ exp, delay }) {
  const { t } = useLanguage();
  const locale = t.locale;
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
      className="sm:pl-12 relative"
    >
      <div className="absolute left-2 top-3 w-4 h-4 rounded-full bg-indigo-600 border-2 border-slate-950 hidden sm:block" />
      <div className="bg-slate-900 rounded-xl p-6 border border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
          <h3 className="text-white font-semibold text-lg">{exp.role}</h3>
          <span className="text-xs text-indigo-400 font-medium bg-indigo-950 px-2 py-1 rounded-md whitespace-nowrap">
            {formatDate(exp.start_date, locale, t.experience.present)} —{' '}
            {exp.current ? t.experience.present : formatDate(exp.end_date, locale, t.experience.present)}
          </span>
        </div>
        <p className="text-indigo-400 text-sm font-medium mb-3">{exp.company}</p>
        {exp.description && (
          <p className="text-slate-400 text-sm leading-relaxed">{exp.description}</p>
        )}
      </div>
    </motion.div>
  );
}
