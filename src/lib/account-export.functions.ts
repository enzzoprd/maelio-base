import { createServerFn } from '@tanstack/react-start';
import type { SupabaseClient } from '@supabase/supabase-js';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';

// Toutes les tables qui contiennent des données de l'utilisateur.
const TABLES = [
  'profiles',
  'subjects',
  'notes',
  'memos',
  'homework',
  'course_pages',
  'custom_formulas',
  'subject_files',
  'ai_conversations',
  'ai_messages',
  'ai_creations',
  'ai_credit_usage',
  'subscriptions',
] as const;

/** Droit d'accès et de portabilité : renvoie toutes les données de l'utilisateur connecté (lecture avec ses propres droits). */
export const exportMyData = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const db = context.supabase as unknown as SupabaseClient;
    const data: Record<string, unknown[]> = {};
    for (const table of TABLES) {
      const { data: rows, error } = await db.from(table).select('*').eq('user_id', context.userId).limit(20000);
      if (error) {
        console.error('[exportMyData] lecture impossible', table, error.message);
        throw new Error('L’export a échoué. Réessaie plus tard.');
      }
      data[table] = rows ?? [];
    }
    // Âge et accord parental : seules les colonnes lisibles par l'élève.
    const { data: access, error: accessError } = await db.from('account_access').select('birth_month, status, ai_allowed, premium_allowed, parent_email').eq('user_id', context.userId);
    if (accessError) throw new Error('L’export a échoué. Réessaie plus tard.');
    data['account_access'] = access ?? [];
    return { exportedAt: new Date().toISOString(), data };
  });
