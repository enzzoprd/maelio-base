import { tr } from '@/lib/i18n';
import { Link } from '@tanstack/react-router';
import { BookOpenText, FileText } from 'lucide-react';
import type { ExtraResults } from '@/lib/search-extra';

/** Résultats de recherche supplémentaires : chapitres de cours et mémos. */
export function ExtraSearchGroups({ data, onPick }: { data: ExtraResults | undefined; onPick: () => void }) {
  if (!data) return null;
  return (
    <>
      {data.chapters.length > 0 && (
        <div className="search-group">
          <p className="search-group-title">{tr('Cours')}</p>
          {data.chapters.map(c => (
            <Link key={c.id} to="/matieres/$subjectId" params={{ subjectId: c.subject_id }} onClick={onPick} className="search-result">
              <span className="search-result-title"><BookOpenText size={14} className="mr-1 inline" aria-hidden/>{c.title || tr('Chapitre sans titre')}</span>
              {c.excerpt && <span className="search-result-excerpt">{c.excerpt}</span>}
            </Link>
          ))}
        </div>
      )}
      {data.memos.length > 0 && (
        <div className="search-group">
          <p className="search-group-title">{tr('Mémos')}</p>
          {data.memos.map(m => (
            <Link key={m.id} to="/memos" onClick={onPick} className="search-result">
              <span className="search-result-title"><FileText size={14} className="mr-1 inline" aria-hidden/>{m.title || tr('Mémo sans titre')}</span>
              {m.chapter && <span className="search-result-excerpt">{m.chapter}</span>}
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
