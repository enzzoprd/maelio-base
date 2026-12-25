import { queryOptions } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { parisToday, type CreditPool } from '@/lib/credits';
import { creditLimit, fetchSubscription } from '@/lib/plan';

type UsageClient = {
  from(table: string): {
    select(columns: string): {
      eq(column: string, value: string): {
        eq(column: string, value: string): {
          eq(column: string, value: string): {
            maybeSingle(): Promise<{ data: { used: number } | null; error: { message: string } | null }>;
          };
        };
      };
    };
  };
};

/** Crédits restants aujourd'hui dans une réserve : « ai » (assistant + scanner) ou « transform » (Révisions). */
export const creditsQuery = (userId: string, pool: CreditPool = 'ai') =>
  queryOptions({
    queryKey: ['ai-credits', userId, pool],
    queryFn: async (): Promise<number> => {
      const client = supabase as unknown as UsageClient;
      const [{ data, error }, subscription] = await Promise.all([
        client.from('ai_credit_usage').select('used').eq('user_id', userId).eq('day', parisToday()).eq('pool', pool).maybeSingle(),
        fetchSubscription(userId).catch(() => null),
      ]);
      if (error) throw new Error(error.message);
      return Math.max(creditLimit(subscription) - (data?.used ?? 0), 0);
    },
  });
