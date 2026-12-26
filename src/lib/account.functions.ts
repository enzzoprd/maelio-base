import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';

export const deleteMyAccount = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { deleteAccount } = await import('@/lib/account-delete.server');
    await deleteAccount(context.userId);
    return { ok: true };
  });
