// Chaque jour : supprime les inscriptions restées sans réponse d'un parent après 7 jours (voir docs/migrations/0007).
import { createClient } from '@supabase/supabase-js';

export default async (): Promise<void> => {
  const url = process.env['SUPABASE_URL'];
  const key = process.env['SUPABASE_SERVICE_ROLE_KEY'];
  if (!url || !key) { console.error('[purge-demandes] configuration incomplète'); return; }
  const db = createClient(url, key, { auth: { persistSession: false } });
  const { data, error } = await db.rpc('expired_access_requests');
  if (error) { console.error('[purge-demandes] lecture impossible', error.message); return; }
  let removed = 0;
  for (const { user_id } of (data ?? []) as { user_id: string }[]) {
    const { error: failure } = await db.auth.admin.deleteUser(user_id);
    if (failure) console.error('[purge-demandes] suppression impossible', failure.message); else removed += 1;
  }
  console.info(`[purge-demandes] ${removed} inscription(s) effacée(s)`);
};

export const config = { schedule: '@daily' };
