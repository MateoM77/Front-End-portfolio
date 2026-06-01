import { motion } from 'framer-motion';
import { useAbout } from '../../hooks/useAbout.js';
import SectionTitle from '../ui/SectionTitle.jsx';
import { useT } from '../../i18n/LanguageContext.jsx';

export default function Contact() {
  const { about } = useAbout();
  const t = useT();

  return (
    <section id="contact" className="py-24 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto text-center">
        <SectionTitle
          title={t.contact.title}
          subtitle={t.contact.subtitle}
        />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-8 space-y-8"
        >
          {about?.email && (
            <a
              href={`mailto:${about.email}`}
              className="inline-block px-10 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold text-lg transition-colors shadow-lg shadow-indigo-900/40"
            >
              {t.contact.sayHello}
            </a>
          )}

          <div className="flex justify-center gap-8 pt-2">
            {about?.github_url && (
              <SocialLink href={about.github_url} label="GitHub" />
            )}
            {about?.linkedin_url && (
              <SocialLink href={about.linkedin_url} label="LinkedIn" />
            )}
            {!about?.github_url && !about?.linkedin_url && (
              <>
                <SocialLink href="https://github.com" label="GitHub" />
                <SocialLink href="https://linkedin.com" label="LinkedIn" />
              </>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function SocialLink({ href, label }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-slate-400 hover:text-indigo-400 transition-colors font-medium text-sm"
    >
      {label}
    </a>
  );
}
