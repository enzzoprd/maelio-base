import { describe, expect, it } from 'vitest';
import { ageGroup, isBirthMonth, sameMailbox } from './age';
import { isActive } from './access';

const now = new Date('2026-12-26T12:00:00Z');

describe('âge', () => {
  it('refuse avant 11 ans et accepte dès le mois des 11 ans', () => {
    expect(ageGroup('2016-01', now)).toBe('too_young');
    expect(ageGroup('2015-12', now)).toBe('needs_parent');
  });
  it('demande un parent jusqu’à la fin du mois des 15 ans', () => {
    expect(ageGroup('2011-12', now)).toBe('needs_parent');
    expect(ageGroup('2011-11', now)).toBe('autonomous');
  });
  it('change de mois à l’heure de Paris', () => {
    expect(ageGroup('2011-12', new Date('2026-12-31T23:30:00Z'))).toBe('autonomous');
  });
  it('refuse les dates impossibles', () => {
    for (const v of ['', '-', '2012-', '-05', '2012-13', '2012-00', '2027-01', '1900-01', "2012-05'"]) expect(isBirthMonth(v, now), v).toBe(false);
    expect(isBirthMonth('2012-05', now)).toBe(true);
  });
});

describe('adresse du parent', () => {
  it('reconnaît la boîte de l’élève sous une autre écriture', () => {
    expect(sameMailbox('Lea.Test+papa@gmail.com', 'leatest@googlemail.com')).toBe(true);
    expect(sameMailbox('lea+parent@exemple.fr', 'LEA@exemple.fr')).toBe(true);
    expect(sameMailbox('papa@exemple.fr', 'lea@exemple.fr')).toBe(false);
  });
});

describe('compte actif', () => {
  it('bloque un compte absent, en attente ou trop jeune', () => {
    expect(isActive(null)).toBe(false);
    expect(isActive({ status: 'too_young', birth_month: '2000-01-01' })).toBe(false);
    expect(isActive({ status: 'pending', birth_month: `${new Date().getFullYear() - 12}-01-01` })).toBe(false);
  });
  it('débloque un compte accepté, ou en attente depuis plus de 15 ans', () => {
    expect(isActive({ status: 'active', birth_month: '2014-01-01' })).toBe(true);
    expect(isActive({ status: 'pending', birth_month: '2005-01-01' })).toBe(true);
  });
});
