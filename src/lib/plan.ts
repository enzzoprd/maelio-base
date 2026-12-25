import { queryOptions } from '@tanstack/react-query';
import type { SupabaseClient } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { DAILY_FREE_CREDITS, DAILY_PREMIUM_CREDITS } from '@/lib/credits';

// La table des abonnements ne figure pas dans les types générés : client non typé.
const db = supabase as unknown as SupabaseClient;

export type Subscription = {
  status: string;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  source: 'stripe' | 'manual';
};

export const isPremium = (sub: Subscription | null | undefined): boolean =>
  Boolean(sub) && (sub!.status === 'active' || sub!.status === 'trialing') && (!sub!.current_period_end || new Date(sub!.current_period_end) > new Date());

export const creditLimit = (sub: Subscription | null | undefined): number => (isPremium(sub) ? DAILY_PREMIUM_CREDITS : DAILY_FREE_CREDITS);

export async function fetchSubscription(userId: string): Promise<Subscription | null> {
  const { data, error } = await db
    .from('subscriptions')
    .select('status, current_period_end, cancel_at_period_end, source')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data ?? null) as Subscription | null;
}

export const subscriptionQuery = (userId: string) =>
  queryOptions({ queryKey: ['subscription', userId], queryFn: () => fetchSubscription(userId) });

/** Nombre de crédits quotidiens de l'utilisateur (5 en gratuit, 10 avec Premium). */
export const creditLimitQuery = (userId: string) =>
  queryOptions({
    queryKey: ['credit-limit', userId],
    queryFn: async () => creditLimit(await fetchSubscription(userId)),
  });
