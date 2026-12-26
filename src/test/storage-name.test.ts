import { describe, expect, it } from 'vitest';
import { storageFileName } from '@/lib/storage-name';

describe('storageFileName', () => {
  it.each([
    ['été.pdf', 'ete.pdf'],
    ['e\u0301te\u0301.pdf', 'ete.pdf'],
    ['Leçon n°3 – l’œuvre [corrigé].PDF', 'Lecon-n-3-l-oeuvre-corrige.PDF'],
    ['../../secret.pdf', 'secret.pdf'],
    ['日本語.png', 'fichier.png'],
    ['🎉', 'fichier'],
    ['cours', 'cours'],
  ])('%s devient %s', (name, expected) => expect(storageFileName(name)).toBe(expected));

  it('raccourcit les noms très longs en gardant l’extension', () => {
    expect(storageFileName(`${'é'.repeat(400)}.pdf`)).toBe(`${'e'.repeat(80)}.pdf`);
  });
});
