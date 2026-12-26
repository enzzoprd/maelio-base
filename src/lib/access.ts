import { queryOptions } from '@tanstack/react-query';
import type { SupabaseClient } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { ageGroup } from '@/lib/age';

// Table absente des types générés : client non typé.
const db = supabase as unknown as SupabaseClient;

export type AccessRow = {
  birth_month: string;
  status: 'active' | 'pending' | 'too_young';
  ai_allowed: boolean;
  premium_allowed: boolean;
  parent_email: string | null;
  token_expires_at: string | null;
  emails_sent: number;
  last_email_at: string | null;
};

/** Même règle que la fonction SQL account_is_active() : un élève en attente devient autonome après ses 15 ans. */
export const isActive = (row: Pick<AccessRow, 'status' | 'birth_month'> | null): boolean =>
  row !== null && (row.status === 'active' || (row.status === 'pending' && ageGroup(row.birth_month.slice(0, 7)) === 'autonomous'));

export const accessQuery = (userId: string) =>
  queryOptions({
    queryKey: ['access', userId],
    staleTime: 5 * 60 * 1000,
    queryFn: async (): Promise<AccessRow | null> => {
      const { data, error } = await db
        .from('account_access')
        .select('birth_month, status, ai_allowed, premium_allowed, parent_email, token_expires_at, emails_sent, last_email_at')
        .eq('user_id', userId)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return (data ?? null) as AccessRow | null;
    },
  });
