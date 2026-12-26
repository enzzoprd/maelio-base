import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FILE_TYPES, fileError, MAX_UPLOAD_BYTES, withFileType } from '@/lib/upload-rules';

// jsdom ne fournit pas arrayBuffer() sur les morceaux de fichier : un objet équivalent suffit.
const file = (name: string, content: string | number[], size?: number) => {
  const bytes = typeof content === 'string' ? new TextEncoder().encode(content) : new Uint8Array(content);
  return { name, size: size ?? bytes.length, slice: (a: number, b: number) => ({ arrayBuffer: async () => bytes.slice(a, b).buffer }) } as unknown as File;
};

describe('fileError', () => {
  it.each([
    ['cours.pdf', '%PDF-1.7 …'], ['photo.JPG', [0xff, 0xd8, 0xff, 0xe0]], ['devoir.docx', [0x50, 0x4b, 3, 4]], ['notes.txt', 'Bonjour'],
  ])('accepte %s', async (name, content) => expect(await fileError(file(name, content))).toBeNull());

  it.each([
    ['page.html', '<script>'], ['dessin.svg', '<svg>'], ['jeu.exe', [0x4d, 0x5a]], ['cours.pdf.js', 'alert(1)'], ['sansextension', 'x'],
    ['faux.pdf', '<html>'], ['faux.png', [0x4d, 0x5a, 1, 2]], ['programme.txt', [0x4d, 0x5a, 1, 2]], ['vide.pdf', ''],
  ])('refuse %s', async (name, content) => expect(await fileError(file(name, content))).toBeTypeOf('string'));

  it('refuse un fichier trop lourd', async () => expect(await fileError(file('gros.pdf', '%PDF', MAX_UPLOAD_BYTES + 1))).toContain('50 Mo'));
});

describe('type envoyé à Supabase', () => {
  it('suit l’extension, même si l’appareil ne dit rien', () => {
    expect(withFileType(new File(['x'], 'Cours.MD')).type).toBe('text/markdown');
    expect(withFileType(new File(['x'], 'a.docx', { type: 'application/zip' })).type).toContain('wordprocessingml');
  });
  it('est autorisé par la base pour chaque extension', () => {
    const sql = readFileSync('docs/migrations/0006_types_de_fichiers.sql', 'utf8');
    expect(Object.values(FILE_TYPES).filter(t => !sql.includes(`'${t}'`))).toEqual([]);
    expect(sql).not.toMatch(/'[^']+\.\*'/);
  });
});
