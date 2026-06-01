import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProjectById } from '../services/api.js';
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx';
import { useT, useLanguage } from '../i18n/LanguageContext.jsx';

const BASE_URL = import.meta.env.VITE_STRAPI_URL || 'http://localhost:1337';

export default function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const t = useT();
  const { language } = useLanguage();

  useEffect(() => {
    setLoading(true);
    getProjectById(id, language)
      .then(({ data }) => setProject(data.data))
      .catch(setError)
      .finally(() => setLoading(false));
  }, [id, language]);

  if (loading) return <div className="pt-16"><LoadingSpinner /></div>;

  if (error || !project) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 pt-16">
        <p className="text-slate-400">{t.projectDetail.notFound}</p>
        <Link to="/" className="text-indigo-400 hover:underline text-sm">
          {t.projectDetail.back}
        </Link>
      </div>
    );
  }

  const imgUrl = project.image?.url
    ? `${BASE_URL}${project.image.url}`
    : null;

  const tags = Array.isArray(project.tech_stack) ? project.tech_stack : [];

  return (
    <div className="pt-24 pb-16 px-4 sm:px-6 max-w-4xl mx-auto">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-slate-400 hover:text-indigo-400 transition-colors mb-8 text-sm"
      >
        {t.projectDetail.back}
      </Link>

      {imgUrl && (
        <img
          src={imgUrl}
          alt={project.title}
          className="w-full h-64 sm:h-80 object-cover rounded-xl mb-8 border border-slate-800"
        />
      )}

      <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4">{project.title}</h1>

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          {tags.map((tag) => (
            <span
              key={tag}
              className="px-3 py-1 text-sm rounded-lg bg-indigo-950 text-indigo-300 border border-indigo-800"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      <p className="text-slate-400 leading-relaxed text-lg mb-8">
        {project.description || project.short_description}
      </p>

      <div className="flex gap-4">
        {project.github_url && (
          <a
            href={project.github_url}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm font-medium transition-colors"
          >
            {t.projectDetail.viewCode}
          </a>
        )}
        {project.live_url && (
          <a
            href={project.live_url}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm font-medium transition-colors"
          >
            {t.projectDetail.liveDemo}
          </a>
        )}
      </div>
    </div>
  );
}
