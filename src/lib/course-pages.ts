import { queryOptions } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export type CoursePage = { id: string; subject_id: string; title: string; content: string; position: number; created_at: string; updated_at: string };

export const COURSE_COLUMNS = 'id, subject_id, title, content, position, created_at, updated_at';
export const MAX_TITLE = 200;
export const MAX_CONTENT = 200000;

export const coursePagesQuery = (userId: string, subjectId: string) =>
  queryOptions({
    queryKey: ['course-pages', userId, subjectId],
    queryFn: async (): Promise<CoursePage[]> => {
      const { data, error } = await supabase
        .from('course_pages')
        .select(COURSE_COLUMNS)
        .eq('user_id', userId)
        .eq('subject_id', subjectId)
        .order('position', { ascending: true })
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });
