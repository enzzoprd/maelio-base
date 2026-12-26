import { queryOptions } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { plainText } from '@/lib/course-format';

export type ChapterHit = { id: string; subject_id: string; title: string; excerpt: string };
export type MemoHit = { id: string; title: string; chapter: string; subject_id: string | null };
export type ExtraResults = { chapters: ChapterHit[]; memos: MemoHit[] };

/** Retire les caractères qui casseraient le filtre PostgREST ou le motif ilike. */
export function safeTerm(term: string): string {
  return term.trim().replace(/[%_,()\\*]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
}

/** Court extrait du texte autour du premier mot trouvé (sans mise en forme). */
export function excerpt(source: string, term: string, radius = 40): string {
  const text = plainText(source).replace(/\s+/g, ' ').trim();
  if (!text) return '';
  const at = text.toLowerCase().indexOf(term.toLowerCase());
  if (at < 0) return text.slice(0, radius * 2) + (text.length > radius * 2 ? '…' : '');
  const start = Math.max(0, at - radius);
  const end = Math.min(text.length, at + term.length + radius);
  return (start > 0 ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '');
}

/** Recherche dans les chapitres de cours et les mémos de l'utilisateur uniquement. */
export const extraSearchQuery = (userId: string, rawTerm: string) => {
  const term = safeTerm(rawTerm);
  return queryOptions({
    queryKey: ['search-extra', userId, term],
    enabled: term.length > 0,
    queryFn: async (): Promise<ExtraResults> => {
      const pattern = `%${term}%`;
      const [chapters, memos] = await Promise.all([
        supabase.from('course_pages').select('id, subject_id, title, content').eq('user_id', userId)
          .or(`title.ilike.${pattern},content.ilike.${pattern}`).order('updated_at', { ascending: false }).limit(10),
        supabase.from('memos').select('id, title, chapter, subject_id').eq('user_id', userId)
          .or(`title.ilike.${pattern},chapter.ilike.${pattern},summary.ilike.${pattern}`).order('updated_at', { ascending: false }).limit(10),
      ]);
      if (chapters.error) throw chapters.error;
      if (memos.error) throw memos.error;
      return {
        chapters: (chapters.data ?? []).map(c => ({ id: c.id, subject_id: c.subject_id, title: c.title, excerpt: excerpt(c.content, term) })),
        memos: memos.data ?? [],
      };
    },
  });
};
