const DEFAULT_DEV_API_URL = 'http://localhost:5000';
const DEFAULT_PROD_API_URL = 'https://mpsa-home-page.onrender.com';

const rawApiUrl = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? DEFAULT_PROD_API_URL : DEFAULT_DEV_API_URL)
).trim();

// Ensure API_BASE_URL always ends with /api (without duplicating /api/api)
export const API_BASE_URL = (() => {
  if (!rawApiUrl) {
    return `${import.meta.env.PROD ? DEFAULT_PROD_API_URL : DEFAULT_DEV_API_URL}/api`;
  }
  if (rawApiUrl === '/api') return '/api';
  const clean = rawApiUrl.replace(/\/+$/, '');
  return clean.endsWith('/api') ? clean : `${clean}/api`;
})();

export const getUploadUrl = (url) => {
  if (!url) return '';
  let cleanUrl = String(url).trim();

  // Strip local or previously deployed Render origins from stored upload paths
  cleanUrl = cleanUrl
    .replace(/^http:\/\/localhost:5000(?=\/)/i, '')
    .replace(/^https:\/\/mpsa-home-page(?:-[a-z0-9-]+)?\.onrender\.com(?=\/)/i, '');

  if (
    cleanUrl.startsWith('http') ||
    cleanUrl.startsWith('data:') ||
    cleanUrl.startsWith('/images/') ||
    cleanUrl.startsWith('/assets/')
  ) {
    return cleanUrl;
  }

  const baseHost = API_BASE_URL.replace(/\/api\/?$/, '');
  const path = cleanUrl.startsWith('/') ? cleanUrl : `/${cleanUrl}`;
  return `${baseHost}${path}`;
};
