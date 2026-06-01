import { motion } from 'framer-motion';
import { useSkills } from '../../hooks/useSkills.js';
import SectionTitle from '../ui/SectionTitle.jsx';
import SkillBadge from '../ui/SkillBadge.jsx';
import LoadingSpinner from '../ui/LoadingSpinner.jsx';
import { useT } from '../../i18n/LanguageContext.jsx';

const FALLBACK_SKILLS = {
  frontend: ['React', 'TypeScript', 'Tailwind CSS', 'HTML5', 'CSS3'],
  backend: ['Node.js', 'Strapi', 'REST APIs'],
  tools: ['Git', 'Vite', 'Figma', 'VS Code'],
};

export default function Skills() {
  const { grouped, loading } = useSkills();
  const hasData = Object.keys(grouped).length > 0;
  const t = useT();

  return (
    <section id="skills" className="py-24 bg-slate-900/50 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <SectionTitle title={t.skills.title} subtitle={t.skills.subtitle} />

        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {(hasData
              ? Object.entries(grouped).map(([cat, skills]) => [cat, skills.map((s) => s.name)])
              : Object.entries(FALLBACK_SKILLS)
            ).map(([category, names], i) => (
              <SkillGroup key={category} category={category} names={names} delay={i * 0.1} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function SkillGroup({ category, names, delay }) {
  const label = category.charAt(0).toUpperCase() + category.slice(1);
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
      className="bg-slate-900 rounded-xl p-6 border border-slate-800"
    >
      <h3 className="text-indigo-400 font-semibold text-xs uppercase tracking-widest mb-4">
        {label}
      </h3>
      <div className="flex flex-wrap gap-2">
        {names.map((name) => (
          <SkillBadge key={name} name={name} category={category} />
        ))}
      </div>
    </motion.div>
  );
}
