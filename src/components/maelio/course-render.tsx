import { tr } from '@/lib/i18n';
import type { ReactNode } from 'react';
import { FileText } from 'lucide-react';
import { parseBlocks, type Block, type ColorName, type Inline } from '@/lib/course-format';
import type { SubjectFile } from '@/lib/workspace';

const COLOR_CLASS: Record<ColorName, string> = {
  rouge: 'text-red-600 dark:text-red-400',
  bleu: 'text-blue-600 dark:text-blue-400',
  vert: 'text-green-700 dark:text-green-400',
  orange: 'text-orange-600 dark:text-orange-400',
  violet: 'text-purple-600 dark:text-purple-400',
};

function renderInline(nodes: Inline[]): ReactNode[] {
  return nodes.map((n, i) => {
    switch (n.t) {
      case 'text': return n.v;
      case 'bold': return <strong key={i}>{renderInline(n.c)}</strong>;
      case 'italic': return <em key={i}>{renderInline(n.c)}</em>;
      case 'mark': return <mark key={i} className="rounded-sm bg-yellow-200 px-0.5 text-foreground dark:bg-yellow-500/40">{renderInline(n.c)}</mark>;
      case 'color': return <span key={i} className={COLOR_CLASS[n.color]}>{renderInline(n.c)}</span>;
      case 'code': return <code key={i} className="rounded bg-muted px-1 py-0.5 text-[0.9em]">{n.v}</code>;
      case 'link': return <a key={i} href={n.href} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">{renderInline(n.c)}</a>;
    }
  });
}

const HEADINGS = {
  1: 'mt-6 mb-2 text-2xl font-bold',
  2: 'mt-5 mb-2 text-xl font-semibold',
  3: 'mt-4 mb-1 text-lg font-semibold',
} as const;

function renderBlock(b: Block, i: number, files: SubjectFile[], onOpenFile: (f: SubjectFile) => void) {
  switch (b.t) {
    case 'h': {
      const Tag = (`h${b.level + 1}` as 'h2' | 'h3' | 'h4');
      return <Tag key={i} className={HEADINGS[b.level]}>{renderInline(b.c)}</Tag>;
    }
    case 'p': return <p key={i} className="my-2 whitespace-pre-wrap leading-relaxed">{renderInline(b.c)}</p>;
    case 'ul': return <ul key={i} className="my-2 list-disc space-y-1 pl-6">{b.items.map((it, j) => <li key={j}>{renderInline(it)}</li>)}</ul>;
    case 'ol': return <ol key={i} className="my-2 list-decimal space-y-1 pl-6">{b.items.map((it, j) => <li key={j}>{renderInline(it)}</li>)}</ol>;
    case 'quote': return <blockquote key={i} className="my-3 whitespace-pre-wrap border-l-4 pl-4 text-muted-foreground">{renderInline(b.c)}</blockquote>;
    case 'hr': return <hr key={i} className="my-4"/>;
    case 'code': return <pre key={i} className="my-3 overflow-x-auto rounded-lg bg-muted p-3 text-sm"><code>{b.v}</code></pre>;
    case 'table':
      return (
        <div key={i} className="my-3 overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead><tr>{b.head.map((c, j) => <th key={j} className="border bg-muted px-3 py-2 text-left font-semibold">{renderInline(c)}</th>)}</tr></thead>
            <tbody>{b.rows.map((r, j) => <tr key={j}>{r.map((c, k) => <td key={k} className="border px-3 py-2">{renderInline(c)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      );
    case 'file': {
      const f = files.find(x => x.id === b.id);
      return f ? (
        <button key={i} type="button" onClick={() => onOpenFile(f)} className="my-2 flex w-full items-center gap-3 rounded-lg border bg-card p-3 text-left hover:bg-accent">
          <FileText className="shrink-0 text-muted-foreground" size={20} aria-hidden/>
          <span className="min-w-0 flex-1 truncate font-medium">{f.file_name}</span>
          <span className="text-sm text-muted-foreground">{tr('Ouvrir')}</span>
        </button>
      ) : (
        <p key={i} className="my-2 rounded-lg border border-dashed p-3 text-sm text-muted-foreground">{tr('Fichier introuvable (il a peut-être été supprimé).')}</p>
      );
    }
  }
}

export function CourseContent({ source, files, onOpenFile }: { source: string; files: SubjectFile[]; onOpenFile: (f: SubjectFile) => void }) {
  const blocks = parseBlocks(source);
  if (blocks.length === 0) return <p className="text-muted-foreground">{tr('Ce chapitre est vide. Clique sur « Modifier » pour écrire ton cours.')}</p>;
  return <div>{blocks.map((b, i) => renderBlock(b, i, files, onOpenFile))}</div>;
}
