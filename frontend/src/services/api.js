import axios from 'axios';

const BASE_URL = import.meta.env.VITE_STRAPI_URL || 'http://localhost:1337';

const api = axios.create({
  baseURL: `${BASE_URL}/api`,
  timeout: 10000,
});

// Helper: append a `locale` query param when provided.
// Strapi i18n falls back to the default locale automatically if the requested
// one has no published entry, so this is safe to pass everywhere.
const withLocale = (url, locale) => {
  if (!locale) return url;
  const sep = url.includes('?') ? '&' : '?';
  return `${url}${sep}locale=${encodeURIComponent(locale)}`;
};

export const getProjects = (locale) =>
  api.get(withLocale('/projects?populate=*&sort=order:asc', locale));

export const getProjectById = (id, locale) =>
  api.get(withLocale(`/projects/${id}?populate=*`, locale));

export const getAbout = (locale) =>
  api.get(withLocale('/about?populate=*', locale));

export const getSkills = (locale) =>
  api.get(withLocale('/skills?sort=category:asc,name:asc', locale));

export const getExperiences = (locale) =>
  api.get(withLocale('/experiences?sort=start_date:desc', locale));

export const getReferences = (locale) =>
  api.get(withLocale('/references?sort=order:asc', locale));

export const getProductsPage = (locale) =>
  api.get(withLocale('/products-page', locale));

export default api;
