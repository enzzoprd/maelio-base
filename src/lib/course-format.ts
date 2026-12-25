// Mise en forme simple des chapitres de cours (aucune bibliothèque externe, aucun HTML brut : tout est sûr).
//
//   # Titre   ## Sous-titre   ### Petit titre
//   **gras**   *italique*   ==surligné==   {rouge:texte coloré}   `code`   [texte](https://lien)
//   - liste   1. liste numérotée   > citation   --- séparateur
//   | A | B |        (tableau : une ligne d'en-tête, puis |---|---|, puis les lignes)
//   |---|---|
//   [[fichier:<identifiant>]]   (sur sa propre ligne : affiche un fichier de la matière)

export const COLORS = ['rouge', 'bleu', 'vert', 'orange', 'violet'] as const;
export type ColorName = (typeof COLORS)[number];

export type Inline =
  | { t: 'text'; v: string }
  | { t: 'bold'; c: Inline[] }
  | { t: 'italic'; c: Inline[] }
  | { t: 'mark'; c: Inline[] }
  | { t: 'color'; color: ColorName; c: Inline[] }
  | { t: 'code'; v: string }
  | { t: 'link'; href: string; c: Inline[] };

export type Block =
  | { t: 'h'; level: 1 | 2 | 3; c: Inline[] }
  | { t: 'p'; c: Inline[] }
  | { t: 'ul'; items: Inline[][] }
  | { t: 'ol'; items: Inline[][] }
  | { t: 'quote'; c: Inline[] }
  | { t: 'hr' }
  | { t: 'code'; v: string }
  | { t: 'table'; head: Inline[][]; rows: Inline[][][] }
  | { t: 'file'; id: string };

const MAX_DEPTH = 6;
const COLOR_OPEN = new RegExp(`^\\{(${COLORS.join('|')}):`);

/** Position de la prochaine occurrence de `token` à partir de `from`, en ignorant les caractères protégés par « \ ». */
function findClose(src: string, from: number, token: string): number {
  for (let j = from; j < src.length; j += 1) {
    if (src[j] === '\\') { j += 1; continue; }
    if (src.startsWith(token, j)) return j;
  }
  return -1;
}

function findItalicClose(src: string, from: number): number {
  for (let j = from; j < src.length; j += 1) {
    if (src[j] === '\\') { j += 1; continue; }
    if (src[j] === '*' && src[j + 1] !== '*' && src[j - 1] !== '*' && j > from && !/\s/.test(src[j - 1] ?? ' ')) return j;
  }
  return -1;
}

function findBrace(src: string, from: number): number {
  let depth = 1;
  for (let j = from; j < src.length; j += 1) {
    if (src[j] === '\\') { j += 1; continue; }
    if (src[j] === '{') depth += 1;
    else if (src[j] === '}') { depth -= 1; if (depth === 0) return j; }
  }
  return -1;
}

export function parseInline(src: string, depth = 0): Inline[] {
  const out: Inline[] = [];
  let text = '';
  const flush = () => { if (text) { out.push({ t: 'text', v: text }); text = ''; } };
  let i = 0;
  while (i < src.length) {
    const ch = src[i] as string;
    if (ch === '\\' && i + 1 < src.length) { text += src[i + 1]; i += 2; continue; }
    if (depth < MAX_DEPTH) {
      if (ch === '`') {
        const end = src.indexOf('`', i + 1);
        if (end > i + 1) { flush(); out.push({ t: 'code', v: src.slice(i + 1, end) }); i = end + 1; continue; }
      }
      if (src.startsWith('**', i)) {
        const end = findClose(src, i + 2, '**');
        if (end > i + 2) { flush(); out.push({ t: 'bold', c: parseInline(src.slice(i + 2, end), depth + 1) }); i = end + 2; continue; }
      }
      if (src.startsWith('==', i)) {
        const end = findClose(src, i + 2, '==');
        if (end > i + 2) { flush(); out.push({ t: 'mark', c: parseInline(src.slice(i + 2, end), depth + 1) }); i = end + 2; continue; }
      }
      if (ch === '{') {
        const open = COLOR_OPEN.exec(src.slice(i, i + 12));
        if (open) {
          const start = i + open[0].length;
          const end = findBrace(src, start);
          if (end >= start) { flush(); out.push({ t: 'color', color: open[1] as ColorName, c: parseInline(src.slice(start, end), depth + 1) }); i = end + 1; continue; }
        }
      }
      if (ch === '[') {
        const mid = src.indexOf('](', i + 1);
        if (mid > i) {
          const urlEnd = src.indexOf(')', mid + 2);
          if (urlEnd > mid) {
            const href = src.slice(mid + 2, urlEnd).trim();
            if (/^(https?:\/\/|mailto:)/i.test(href)) {
              flush();
              out.push({ t: 'link', href, c: parseInline(src.slice(i + 1, mid), depth + 1) });
              i = urlEnd + 1;
              continue;
            }
          }
        }
      }
      if (ch === '*' && src[i + 1] !== '*' && src[i + 1] !== undefined && !/\s/.test(src[i + 1] as string)) {
        const end = findItalicClose(src, i + 1);
        if (end > i + 1) { flush(); out.push({ t: 'italic', c: parseInline(src.slice(i + 1, end), depth + 1) }); i = end + 1; continue; }
      }
    }
    text += ch;
    i += 1;
  }
  flush();
  return out;
}

const HEADING = /^(#{1,3})\s+(.*)$/;
const UL = /^\s*[-*•]\s+(.*)$/;
const OL = /^\s*\d+[.)]\s+(.*)$/;
const HR = /^\s*(-{3,}|\*{3,}|_{3,})\s*$/;
const TABLE_SEPARATOR = /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/;
const FILE_EMBED = /^\s*\[\[fichier:([0-9a-fA-F-]{36})\]\]\s*$/;

const isTableRow = (line: string) => line.trim().startsWith('|');

function splitRow(line: string): string[] {
  let body = line.trim();
  if (body.startsWith('|')) body = body.slice(1);
  if (body.endsWith('|') && !body.endsWith('\\|')) body = body.slice(0, -1);
  const cells: string[] = [];
  let current = '';
  for (let i = 0; i < body.length; i += 1) {
    if (body[i] === '\\' && body[i + 1] === '|') { current += '|'; i += 1; continue; }
    if (body[i] === '|') { cells.push(current.trim()); current = ''; continue; }
    current += body[i];
  }
  cells.push(current.trim());
  return cells;
}

const startsBlock = (line: string, next: string | undefined) =>
  HEADING.test(line) || UL.test(line) || OL.test(line) || HR.test(line) || line.startsWith('>') || line.startsWith('```') || FILE_EMBED.test(line) ||
  (isTableRow(line) && next !== undefined && TABLE_SEPARATOR.test(next));

export function parseBlocks(src: string): Block[] {
  const lines = src.replace(/\r\n?/g, '\n').split('\n');
  const blocks: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i] as string;
    if (line.trim() === '') { i += 1; continue; }

    if (line.startsWith('```')) {
      const code: string[] = [];
      i += 1;
      while (i < lines.length && !(lines[i] as string).startsWith('```')) { code.push(lines[i] as string); i += 1; }
      i += 1;
      blocks.push({ t: 'code', v: code.join('\n') });
      continue;
    }

    const file = FILE_EMBED.exec(line);
    if (file) { blocks.push({ t: 'file', id: (file[1] as string).toLowerCase() }); i += 1; continue; }

    const heading = HEADING.exec(line);
    if (heading) { blocks.push({ t: 'h', level: (heading[1] as string).length as 1 | 2 | 3, c: parseInline((heading[2] as string).trim()) }); i += 1; continue; }

    if (HR.test(line)) { blocks.push({ t: 'hr' }); i += 1; continue; }

    if (isTableRow(line) && TABLE_SEPARATOR.test(lines[i + 1] ?? '')) {
      const head = splitRow(line).map(cell => parseInline(cell));
      i += 2;
      const rows: Inline[][][] = [];
      while (i < lines.length && isTableRow(lines[i] as string)) {
        rows.push(splitRow(lines[i] as string).map(cell => parseInline(cell)));
        i += 1;
      }
      blocks.push({ t: 'table', head, rows });
      continue;
    }

    if (line.startsWith('>')) {
      const quote: string[] = [];
      while (i < lines.length && (lines[i] as string).startsWith('>')) { quote.push((lines[i] as string).replace(/^>\s?/, '')); i += 1; }
      blocks.push({ t: 'quote', c: parseInline(quote.join('\n')) });
      continue;
    }

    if (UL.test(line) && !HR.test(line)) {
      const items: Inline[][] = [];
      while (i < lines.length && UL.test(lines[i] as string) && !HR.test(lines[i] as string)) { items.push(parseInline((UL.exec(lines[i] as string) as RegExpExecArray)[1] as string)); i += 1; }
      blocks.push({ t: 'ul', items });
      continue;
    }

    if (OL.test(line)) {
      const items: Inline[][] = [];
      while (i < lines.length && OL.test(lines[i] as string)) { items.push(parseInline((OL.exec(lines[i] as string) as RegExpExecArray)[1] as string)); i += 1; }
      blocks.push({ t: 'ol', items });
      continue;
    }

    const paragraph: string[] = [line];
    i += 1;
    while (i < lines.length && (lines[i] as string).trim() !== '' && !startsBlock(lines[i] as string, lines[i + 1])) { paragraph.push(lines[i] as string); i += 1; }
    blocks.push({ t: 'p', c: parseInline(paragraph.join('\n')) });
  }
  return blocks;
}

/** Texte brut d'un chapitre (pour l'aperçu dans les listes et la recherche). */
export function plainText(src: string): string {
  const flat = (nodes: Inline[]): string => nodes.map(n => (n.t === 'text' || n.t === 'code' ? n.v : flat(n.c))).join('');
  return parseBlocks(src)
    .map(b => {
      switch (b.t) {
        case 'h': case 'p': case 'quote': return flat(b.c);
        case 'ul': case 'ol': return b.items.map(flat).join(' ');
        case 'table': return [...b.head, ...b.rows.flat()].map(flat).join(' ');
        case 'code': return b.v;
        default: return '';
      }
    })
    .filter(Boolean)
    .join(' ');
}
