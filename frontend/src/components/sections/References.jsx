import { motion } from 'framer-motion';
import { useReferences } from '../../hooks/useReferences.js';
import SectionTitle from '../ui/SectionTitle.jsx';
import LoadingSpinner from '../ui/LoadingSpinner.jsx';
import { useT } from '../../i18n/LanguageContext.jsx';

const FALLBACK = [
  {
    id: 'placeholder-1',
    full_name: 'Pendiente de configurar',
    position: 'Agrega tus referencias',
    company: 'Strapi · Content Manager',
    relationship:
      'Crea entradas en el content type "Reference" desde el panel de Strapi para que aparezcan aquí.',
    email: null,
    phone: null,
  },
];

export default function References() {
  const { references, loading } = useReferences();
  const t = useT();

  const display = references.length > 0 ? references : FALLBACK;

  return (
    <section id="references" className="py-24 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">
        <SectionTitle title={t.references.title} subtitle={t.references.subtitle} />

        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {display.map((ref, i) => (
              <ReferenceCard key={ref.id} reference={ref} delay={i * 0.1} t={t} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function ReferenceCard({ reference, delay, t }) {
  const { full_name, position, company, relationship, email, phone } = reference;

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
      className="bg-slate-900 rounded-xl p-6 border border-slate-800 hover:border-indigo-700 transition-colors"
    >
      <h3 className="text-white font-semibold text-lg">{full_name}</h3>

      {(position || company) && (
        <p className="text-indigo-400 text-sm font-medium mt-1">
          {position}
          {position && company && ' · '}
          {company}
        </p>
      )}

      {relationship && (
        <p className="text-slate-400 text-sm mt-3 leading-relaxed">
          <span className="text-slate-500 uppercase tracking-widest text-xs mr-2">
            {t.references.relationship}:
          </span>
          {relationship}
        </p>
      )}

      {(email || phone) && (
        <div className="mt-4 pt-4 border-t border-slate-800 flex flex-col gap-1.5 text-sm">
          {email && (
            <a
              href={`mailto:${email}`}
              className="text-slate-300 hover:text-indigo-400 transition-colors break-all"
            >
              ✉️ {email}
            </a>
          )}
          {phone && (
            <a
              href={`tel:${phone.replace(/\s+/g, '')}`}
              className="text-slate-300 hover:text-indigo-400 transition-colors"
            >
              📞 {phone}
            </a>
          )}
        </div>
      )}
    </motion.article>
  );
}
