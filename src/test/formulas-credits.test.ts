import { describe, expect, it } from 'vitest';
import { FORMULAS, FORMULA_SUBJECTS, normalizeSearch, searchFormulas } from '@/lib/formulas';
import { DAILY_FREE_CREDITS, DAILY_PREMIUM_CREDITS, parisToday } from '@/lib/credits';

describe('formules', () => {
  it('chaque formule a un identifiant unique, un nom et une matière connue', () => {
    expect(new Set(FORMULAS.map(f => f.id)).size).toBe(FORMULAS.length);
    for (const f of FORMULAS) {
      expect(f.name.trim()).not.toBe('');
      expect(f.formula.trim()).not.toBe('');
      expect(FORMULA_SUBJECTS).toContain(f.subject);
    }
  });

  it('la recherche ignore les accents et les majuscules', () => {
    expect(normalizeSearch('  Dérivée ')).toBe('derivee');
    const accent = searchFormulas('dérivée', null).map(f => f.id);
    const plain = searchFormulas('DERIVEE', null).map(f => f.id);
    expect(accent.length).toBeGreaterThan(0);
    expect(plain).toEqual(accent);
  });

  it('une recherche vide renvoie tout, et le filtre par matière s’applique', () => {
    expect(searchFormulas('', null)).toHaveLength(FORMULAS.length);
    const maths = searchFormulas('', 'Mathématiques');
    expect(maths.length).toBeGreaterThan(0);
    expect(maths.every(f => f.subject === 'Mathématiques')).toBe(true);
  });

  it('tous les mots recherchés doivent être présents', () => {
    expect(searchFormulas('zzzzzz introuvable', null)).toEqual([]);
  });
});

describe('crédits', () => {
  it('les limites quotidiennes sont celles annoncées', () => {
    expect(DAILY_FREE_CREDITS).toBe(5);
    expect(DAILY_PREMIUM_CREDITS).toBe(10);
  });

  it('la journée est comptée à l’heure de Paris', () => {
    expect(parisToday(new Date('2026-12-27T12:00:00Z'))).toBe('2026-12-27');
    expect(parisToday(new Date('2026-12-27T23:30:00Z'))).toBe('2026-12-28'); // minuit passé à Paris (UTC+1)
    expect(parisToday(new Date('2026-07-01T22:30:00Z'))).toBe('2026-07-02'); // heure d’été (UTC+2)
    expect(parisToday(new Date('2026-07-01T21:30:00Z'))).toBe('2026-07-01');
  });
});
