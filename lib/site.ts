export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'Missão Ortodoxa da Bahia';
// Na Vercel, se NEXT_PUBLIC_SITE_URL não estiver definida, usa o domínio de produção do projeto.
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');
export const IS_DEMO = process.env.NEXT_PUBLIC_DEMO !== '0';
