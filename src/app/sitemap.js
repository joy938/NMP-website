

export const dynamic = 'force-static';

export default function sitemap() {
  const baseUrl = 'https://nmp-website.netlify.app';
  const routes = [
    '',
    '/sangha',
    '/sangha/expenses',
    '/pronami',
    '/expenses',
    '/schedule',
    '/gallery',
    '/smaranika',
    '/play',
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));
}