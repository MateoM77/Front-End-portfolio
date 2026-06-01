import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext.jsx';

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const { language, toggleLanguage, t } = useLanguage();

  const navLinks = [
    { label: t.nav.about, href: '#about' },
    { label: t.nav.skills, href: '#skills' },
    { label: t.nav.projects, href: '#projects' },
    { label: t.nav.experience, href: '#experience' },
    { label: t.nav.references, href: '#references' },
    { label: t.nav.contact, href: '#contact' },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (e, href) => {
    if (location.pathname !== '/') return;
    e.preventDefault();
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
    setMenuOpen(false);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-slate-950/90 backdrop-blur-sm shadow-lg' : 'bg-transparent'
      }`}
    >
      <nav className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link
          to="/"
          className="text-xl font-bold text-indigo-400 hover:text-indigo-300 transition-colors"
        >
          {'Portfolio'}
        </Link>

        {/* Desktop nav */}
        <ul className="hidden md:flex gap-8 items-center">
          {navLinks.map(({ label, href }) => (
            <li key={href}>
              <a
                href={href}
                onClick={(e) => handleNavClick(e, href)}
                className="text-sm text-slate-400 hover:text-indigo-400 transition-colors font-medium"
              >
                {label}
              </a>
            </li>
          ))}
          <li>
            <Link
              to="/products"
              className="text-sm text-slate-400 hover:text-indigo-400 transition-colors font-medium"
            >
              {t.nav.products}
            </Link>
          </li>
          <li>
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label={t.nav.switchLanguage}
              title={t.nav.switchLanguage}
              className="text-xs font-semibold px-2.5 py-1 rounded-md border border-slate-700 text-slate-300 hover:text-indigo-300 hover:border-indigo-500 transition-colors"
            >
              🌐 {language === 'es' ? 'EN' : 'ES'}
            </button>
          </li>
        </ul>

        {/* Mobile controls */}
        <div className="md:hidden flex items-center gap-2">
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={t.nav.switchLanguage}
            title={t.nav.switchLanguage}
            className="text-xs font-semibold px-2.5 py-1 rounded-md border border-slate-700 text-slate-300 hover:text-indigo-300 hover:border-indigo-500 transition-colors"
          >
            🌐 {language === 'es' ? 'EN' : 'ES'}
          </button>
          <button
            className="p-2 text-slate-400 hover:text-indigo-400"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={t.nav.toggleMenu}
          >
            <span className="block w-6 h-0.5 bg-current mb-1.5" />
            <span className="block w-6 h-0.5 bg-current mb-1.5" />
            <span className="block w-6 h-0.5 bg-current" />
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-slate-900 border-t border-slate-800">
          <ul className="px-4 py-4 flex flex-col gap-4">
            {navLinks.map(({ label, href }) => (
              <li key={href}>
                <a
                  href={href}
                  onClick={(e) => handleNavClick(e, href)}
                  className="block text-slate-300 hover:text-indigo-400 transition-colors font-medium py-1"
                >
                  {label}
                </a>
              </li>
            ))}
            <li>
              <Link
                to="/products"
                onClick={() => setMenuOpen(false)}
                className="block text-slate-300 hover:text-indigo-400 transition-colors font-medium py-1"
              >
                {t.nav.products}
              </Link>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
