import { motion } from 'framer-motion';
import { useAbout } from '../../hooks/useAbout.js';
import SectionTitle from '../ui/SectionTitle.jsx';
import LoadingSpinner from '../ui/LoadingSpinner.jsx';
import { useT } from '../../i18n/LanguageContext.jsx';

const BASE_URL = import.meta.env.VITE_STRAPI_URL || 'http://localhost:1337';

export default function About() {
  const { about, loading } = useAbout();
  const t = useT();

  return (
    <section id="about" className="py-24 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <SectionTitle title={t.about.title} subtitle={t.about.subtitle} />

        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            {/* Avatar */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="flex justify-center"
            >
              <div className="w-56 h-56 sm:w-72 sm:h-72 rounded-full overflow-hidden border-4 border-indigo-600 shadow-2xl shadow-indigo-950">
                {about?.avatar?.url ? (
                  <img
                    src={`${BASE_URL}${about.avatar.url}`}
                    alt={about?.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-indigo-800 to-purple-900 flex items-center justify-center text-7xl select-none">
                    👤
                  </div>
                )}
              </div>
            </motion.div>

            {/* Bio */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="space-y-4"
            >
              <h3 className="text-2xl font-bold text-white">
                {about?.name || t.about.defaultName}
              </h3>
              {about?.title && (
                <p className="text-indigo-400 font-medium">{about.title}</p>
              )}
              <p className="text-slate-400 leading-relaxed">
                {about?.bio || t.about.defaultBio}
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-2 text-sm text-slate-400">
                {about?.location && <span>📍 {about.location}</span>}
                {about?.email && (
                  <a
                    href={`mailto:${about.email}`}
                    className="hover:text-indigo-400 transition-colors"
                  >
                     📧  {about.email}
                  </a>
                )}
              </div>

              <div className="flex gap-3 pt-2">
                {about?.github_url && (
                  <a
                    href={about.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-sm rounded-lg transition-colors text-slate-300"
                  >
                    GitHub
                  </a>
                )}
                {about?.linkedin_url && (
                  <a
                    href={about.linkedin_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-sm rounded-lg transition-colors text-slate-300"
                  >
                    LinkedIn
                  </a>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </section>
  );
}
