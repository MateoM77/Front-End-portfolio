import { useT } from '../../i18n/LanguageContext.jsx';

export default function Footer() {
  const t = useT();
  return (
    <footer className="bg-slate-900 border-t border-slate-800 py-6 text-center text-slate-500 text-sm">
      <p>
        {t.footer.builtWith}{' '}
        <span className="text-indigo-400">React 18</span> +{' '}
        <span className="text-indigo-400">Strapi v4</span>.
      </p>
    </footer>
  );
}
