import { createIsomorphicFn } from '@tanstack/react-start';
import { getCookie } from '@tanstack/react-start/server';

/** Le français est la langue du code. L'anglais vient du dictionnaire src/lib/en.ts, dont les clés sont les textes français. */
export type Lang = 'fr' | 'en';
const COOKIE = 'maelio_langue';

const readCookie = createIsomorphicFn()
  .server(() => {
    // Hors d'une visite (tâche planifiée, tests), il n'y a pas de cookie : français.
    try { return getCookie(COOKIE); } catch { return undefined; }
  })
  .client(() => document.cookie.match(/(?:^|; )maelio_langue=(\w+)/)?.[1]);

/** Un lien peut fixer la langue (?langue=en), par exemple dans la partie anglaise d'un e-mail. */
const asked = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('langue');

/** Langue choisie. Sur le serveur, elle est lue dans la requête : deux visiteurs ne se mélangent jamais. */
export const getLang = (): Lang => (readCookie() === 'en' ? 'en' : 'fr');

export function setLang(lang: Lang): void {
  document.cookie = `${COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax${location.protocol === 'https:' ? '; secure' : ''}`;
}

/** Recharge la page en cours sans ?langue=…, sinon le lien reprendrait le dessus sur le choix fait avec le bouton. */
export function reloadPage(): void {
  const url = new URL(location.href);
  if (!url.searchParams.has('langue')) { location.reload(); return; }
  url.searchParams.delete('langue');
  location.replace(url.href);
}

if ((asked === 'en' || asked === 'fr') && typeof document !== 'undefined' && asked !== getLang()) {
  setLang(asked);
  // Le serveur vient d'envoyer l'autre langue : on recharge, sauf si le navigateur refuse les cookies (cela bouclerait).
  if (getLang() === asked) { reloadPage(); await new Promise(() => undefined); }
}

// Le dictionnaire n'est téléchargé que par ceux qui lisent en anglais. Le serveur, lui, l'a toujours.
let dictionary: Record<string, string> = {};
export async function loadEnglish(): Promise<void> { dictionary = (await import('./en')).en; }
if (typeof document === 'undefined' || getLang() === 'en') await loadEnglish();

const fill = (text: string, values: readonly unknown[]) => text.replace(/\{(\d)\}/g, (_, i: string) => String(values[Number(i)] ?? ''));

// Phrases à trous (« Attends {0} minutes… ») reçues déjà remplies, par exemple depuis le serveur.
let patterns: [RegExp, string][] | undefined;
function byPattern(text: string): string | undefined {
  patterns ??= Object.entries(dictionary)
    .filter(([key]) => key.includes('{0}') && key.replace(/\{\d\}/g, '').trim().length > 11)
    .map(([key, value]) => [new RegExp(`^${key.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\d\}/g, '(.+?)')}$`, 's'), value]);
  for (const [pattern, value] of patterns) {
    const found = pattern.exec(text);
    if (found) return fill(value, found.slice(1).map(part => dictionary[part] ?? part));
  }
  return undefined;
}

/** Traduit un texte de l'interface. Un texte absent du dictionnaire reste en français : jamais de case vide. */
export function translate(text: string, lang: Lang, values: readonly unknown[] = []): string {
  if (lang === 'fr') return fill(text, values);
  const core = text.trim();
  const english = Object.hasOwn(dictionary, core) ? dictionary[core] : values.length ? undefined : byPattern(core);
  if (english === undefined) return fill(text, values);
  const before = text.slice(0, text.indexOf(core));
  const after = text.slice(before.length + core.length);
  // En anglais, pas d'espace avant « : ; ? ! » ni à l'intérieur des guillemets.
  return fill((/^[:;?!.,”)]/.test(english) ? '' : before) + english + (english.endsWith('“') ? '' : after), values);
}

export const tr = (text: string, ...values: unknown[]): string => translate(text, getLang(), values);

export const dateLocale = () => (getLang() === 'en' ? 'en-GB' : 'fr-FR');
