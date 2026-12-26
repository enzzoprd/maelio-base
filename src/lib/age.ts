/** Âge minimum pour utiliser Maelio. */
export const MIN_AGE = 11;
/** En dessous de cet âge, un parent doit donner son accord (loi Informatique et Libertés, article 45). */
export const CONSENT_AGE = 15;

export const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

const parse = (birthMonth: string): number | null => {
  const m = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(birthMonth);
  return m ? Number(m[1]) * 12 + Number(m[2]) - 1 : null;
};
const nowIndex = (now: Date) => {
  const [y, m] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit' }).format(now).split('-');
  return Number(y) * 12 + Number(m) - 1;
};

/** Mois de naissance plausible, au format AAAA-MM. */
export function isBirthMonth(birthMonth: string, now = new Date()): boolean {
  const birth = parse(birthMonth);
  if (birth === null) return false;
  const months = nowIndex(now) - birth;
  return months >= 0 && months <= 110 * 12;
}

export type AgeGroup = 'too_young' | 'needs_parent' | 'autonomous';

/**
 * Seul le mois est demandé. L'élève qui a 11 ans ce mois-ci est accepté ;
 * l'accord du parent, lui, reste demandé jusqu'à la fin du mois des 15 ans.
 */
export function ageGroup(birthMonth: string, now = new Date()): AgeGroup {
  const birth = parse(birthMonth);
  if (birth === null) throw new Error('mois de naissance invalide');
  const months = nowIndex(now) - birth;
  if (months < MIN_AGE * 12) return 'too_young';
  return months > CONSENT_AGE * 12 ? 'autonomous' : 'needs_parent';
}

/** Deux adresses qui arrivent dans la même boîte sont considérées comme identiques (majuscules, « +alias », points Gmail). */
export function sameMailbox(a: string, b: string): boolean {
  const normalize = (email: string) => {
    const [name = '', domain = ''] = email.trim().toLowerCase().split('@');
    const base = name.split('+')[0] ?? '';
    return ['gmail.com', 'googlemail.com'].includes(domain) ? `${base.replace(/\./g, '')}@gmail.com` : `${base}@${domain}`;
  };
  return normalize(a) === normalize(b);
}
