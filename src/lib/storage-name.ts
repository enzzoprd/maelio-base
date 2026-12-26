const MAX_BASE = 80;
const MAX_EXTENSION = 10;

const clean = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/œ/g, 'oe').replace(/Œ/g, 'OE').replace(/æ/g, 'ae').replace(/Æ/g, 'AE')
    .replace(/[^A-Za-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');

/**
 * Nom de fichier accepté par le stockage Supabase, qui refuse les accents et certains symboles.
 * Le nom d'origine reste affiché à l'élève (colonne « file_name »).
 */
export function storageFileName(name: string): string {
  const dot = name.lastIndexOf('.');
  const base = clean(dot > 0 ? name.slice(0, dot) : name).slice(0, MAX_BASE) || 'fichier';
  const extension = dot > 0 ? clean(name.slice(dot + 1)).slice(0, MAX_EXTENSION) : '';
  return extension ? `${base}.${extension}` : base;
}
