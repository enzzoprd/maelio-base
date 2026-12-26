/** Adresse publique du site (à changer si un nom de domaine est acheté, ici et dans public/robots.txt et public/sitemap.xml). */
export const SITE_URL = 'https://maelio.netlify.app';

export const canonical = (path: string) => [{ rel: 'canonical', href: `${SITE_URL}${path}` }];
