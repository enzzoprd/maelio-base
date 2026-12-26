import { globSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { en } from './en';
import { FORMULAS } from './formulas';
import { sections } from './maelio';
import { MONTHS } from './age';
import { loadEnglish, translate } from './i18n';

await loadEnglish();

const SAME = new Set(['…', 'Supabase', 'Netlify', 'Cloudflare', 'Brevo', 'Google', 'Stripe']);
const holes = (text: string) => (text.match(/\{\d\}/g) ?? []).sort().join();

describe('version anglaise', () => {
  it('traduit chaque texte affiché par tr(…)', () => {
    const missing: string[] = [];
    for (const file of globSync('src/**/*.{ts,tsx}')) {
      if (/\.test\.|lib[\\/]i18n/.test(file)) continue;
      for (const [, raw] of readFileSync(file, 'utf8').matchAll(/\btr\('((?:[^'\\]|\\.)*)'/g)) {
        const key = raw!.replace(/\\n/g, '\n').replace(/\\(.)/g, '$1').trim();
        if (!SAME.has(key) && !Object.hasOwn(en, key)) missing.push(`${file} : ${key}`);
      }
    }
    expect(missing).toEqual([]);
  });
  it('traduit le menu, les mois et les formules', () => {
    const texts = [...sections.map(s => s.label), ...MONTHS, ...FORMULAS.flatMap(f => [f.subject, f.topic, f.name])];
    expect(texts.filter(t => !Object.hasOwn(en, t) && t !== 'pH')).toEqual([]);
  });
  it('garde les mêmes trous dans les deux langues', () => {
    expect(Object.entries(en).filter(([fr, english]) => holes(fr) !== holes(english))).toEqual([]);
  });
  it('ne touche à rien en français', () => {
    expect(translate(' : écris à ', 'fr')).toBe(' : écris à ');
    expect(translate('Modifier {0}', 'fr', ['X'])).toBe('Modifier X');
  });
  it('place bien les espaces, et reconnaît une phrase déjà remplie', () => {
    expect(translate(' : écris à ', 'en')).toBe(': write to ');
    expect(translate('Supprimer « ', 'en')).toBe('Delete “');
    expect(translate(' » ?', 'en')).toBe('”?');
    expect(translate('Attends 10 minutes avant de renvoyer une demande.', 'en')).toBe('Wait 10 minutes before sending the request again.');
    expect(translate('Tu as utilisé tes 5 crédits du jour pour les Révisions. Ils reviennent demain.', 'en')).toBe('You have used your 5 credits for today for Revision. They come back tomorrow.');
    expect(translate('Cours de Mme Durand', 'en')).toBe('Cours de Mme Durand');
  });
});
