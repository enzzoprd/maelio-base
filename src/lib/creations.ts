import { queryOptions } from '@tanstack/react-query';
import type { SupabaseClient } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

// La table des créations ne figure pas dans les types générés : client non typé.
const db = supabase as unknown as SupabaseClient;

export type CreationKind = 'summary' | 'quiz' | 'flashcards';
export const KIND_LABEL: Record<CreationKind, string> = { summary: 'Résumé', quiz: 'Quiz', flashcards: 'Cartes de révision' };

export type Creation = { id: string; kind: CreationKind; title: string; content: unknown; created_at: string };
export type QuizQuestion = { question: string; options: string[]; answer_index: number; explanation: string };
export type Flashcard = { front: string; back: string };

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const str = (v: unknown) => (typeof v === 'string' ? v : '');

export function asSummary(content: unknown): string {
  return isRecord(content) ? str(content['text']) : '';
}

export function asQuiz(content: unknown): QuizQuestion[] {
  if (!isRecord(content) || !Array.isArray(content['questions'])) return [];
  return content['questions'].flatMap((q): QuizQuestion[] => {
    if (!isRecord(q) || !Array.isArray(q['options'])) return [];
    const options = q['options'].map(str);
    const answer = typeof q['answer_index'] === 'number' ? q['answer_index'] : -1;
    if (options.length < 2 || answer < 0 || answer >= options.length) return [];
    return [{ question: str(q['question']), options, answer_index: answer, explanation: str(q['explanation']) }];
  });
}

export function asCards(content: unknown): Flashcard[] {
  if (!isRecord(content) || !Array.isArray(content['cards'])) return [];
  return content['cards'].flatMap((c): Flashcard[] => (isRecord(c) ? [{ front: str(c['front']), back: str(c['back']) }] : []));
}

export const creationsQuery = (userId: string) =>
  queryOptions({
    queryKey: ['ai-creations', userId],
    queryFn: async (): Promise<Creation[]> => {
      const { data, error } = await db
        .from('ai_creations')
        .select('id, kind, title, content, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) throw new Error(error.message);
      return (data ?? []) as Creation[];
    },
  });

export async function deleteCreation(userId: string, id: string): Promise<void> {
  const { error } = await db.from('ai_creations').delete().eq('id', id).eq('user_id', userId);
  if (error) throw new Error(error.message);
}
