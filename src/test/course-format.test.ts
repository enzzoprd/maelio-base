import { describe, expect, it } from 'vitest';
import { parseBlocks, parseInline, plainText } from '@/lib/course-format';

describe('mise en forme des chapitres', () => {
  it('lit gras, italique, surligné et code', () => {
    expect(parseInline('a **b** *c* ==d== `e`')).toEqual([
      { t: 'text', v: 'a ' },
      { t: 'bold', c: [{ t: 'text', v: 'b' }] },
      { t: 'text', v: ' ' },
      { t: 'italic', c: [{ t: 'text', v: 'c' }] },
      { t: 'text', v: ' ' },
      { t: 'mark', c: [{ t: 'text', v: 'd' }] },
      { t: 'text', v: ' ' },
      { t: 'code', v: 'e' },
    ]);
  });

  it('lit les couleurs autorisées et ignore les autres', () => {
    expect(parseInline('{rouge:vite}')).toEqual([{ t: 'color', color: 'rouge', c: [{ t: 'text', v: 'vite' }] }]);
    expect(parseInline('{noir:vite}')).toEqual([{ t: 'text', v: '{noir:vite}' }]);
  });

  it('n’accepte que les liens http, https et mailto', () => {
    expect(parseInline('[ok](https://maelio.netlify.app)')).toEqual([{ t: 'link', href: 'https://maelio.netlify.app', c: [{ t: 'text', v: 'ok' }] }]);
    expect(parseInline('[mail](mailto:a@b.fr)')[0]).toMatchObject({ t: 'link' });
    for (const bad of ['javascript:alert(1)', 'data:text/html,x', 'vbscript:x', '//evil.test']) {
      expect(parseInline(`[x](${bad})`).some(n => n.t === 'link')).toBe(false);
    }
  });

  it('ne produit jamais de HTML brut : une balise reste du texte', () => {
    const nodes = parseInline('<script>alert(1)</script>');
    expect(nodes).toEqual([{ t: 'text', v: '<script>alert(1)</script>' }]);
  });

  it('le caractère « \\ » protège un symbole', () => {
    expect(parseInline('\\*pas italique\\*')).toEqual([{ t: 'text', v: '*pas italique*' }]);
  });

  it('une mise en forme trop imbriquée ne plante pas', () => {
    const deep = '**'.repeat(50) + 'x' + '**'.repeat(50);
    expect(() => parseInline(deep)).not.toThrow();
  });

  it('découpe titres, listes, citation, séparateur et code', () => {
    const blocks = parseBlocks('# Titre\n\n- un\n- deux\n\n1. a\n2. b\n\n> cité\n\n---\n\n```\nx = 1\n```');
    expect(blocks.map(b => b.t)).toEqual(['h', 'ul', 'ol', 'quote', 'hr', 'code']);
    expect(blocks[0]).toMatchObject({ t: 'h', level: 1 });
    expect(blocks[1]).toMatchObject({ t: 'ul' });
    expect((blocks[1] as { items: unknown[] }).items).toHaveLength(2);
    expect(blocks[5]).toEqual({ t: 'code', v: 'x = 1' });
  });

  it('lit un tableau avec en-tête et lignes', () => {
    const blocks = parseBlocks('| A | B |\n|---|---|\n| 1 | 2 |\n| 3 | 4 |');
    expect(blocks).toHaveLength(1);
    const table = blocks[0] as { t: string; head: unknown[]; rows: unknown[] };
    expect(table.t).toBe('table');
    expect(table.head).toHaveLength(2);
    expect(table.rows).toHaveLength(2);
  });

  it('accepte « \\| » dans une cellule', () => {
    const table = parseBlocks('| a\\|b | c |\n|---|---|\n| 1 | 2 |')[0] as { head: { t: string; v?: string }[][] };
    expect(table.head[0]).toEqual([{ t: 'text', v: 'a|b' }]);
  });

  it('reconnaît l’insertion d’un fichier par son identifiant', () => {
    const id = '123e4567-e89b-12d3-a456-426614174000';
    expect(parseBlocks(`[[fichier:${id.toUpperCase()}]]`)).toEqual([{ t: 'file', id }]);
    expect(parseBlocks('[[fichier:pas-un-id]]')[0]).toMatchObject({ t: 'p' });
  });

  it('gère les fins de ligne Windows et un texte vide', () => {
    expect(parseBlocks('# A\r\n\r\ntexte').map(b => b.t)).toEqual(['h', 'p']);
    expect(parseBlocks('')).toEqual([]);
    expect(parseBlocks('   \n  ')).toEqual([]);
  });

  it('plainText enlève la mise en forme', () => {
    expect(plainText('# Titre\n\nUn **mot** important.\n\n- a\n- b')).toBe('Titre Un mot important. a b');
    expect(plainText('---')).toBe('');
  });
});
