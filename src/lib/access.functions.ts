import { createMiddleware, createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';

const email = z.string().trim().toLowerCase().email('Cette adresse e-mail n’est pas valide.').max(254);
const token = z.string().regex(/^[A-Za-z0-9_-]{43}$/);

/** Compte actif ET assistant IA autorisé (par l'élève de 15 ans et plus, ou par son parent). */
export const requireAiAccess = createMiddleware({ type: 'function' })
  .middleware([requireSupabaseAuth])
  .server(async ({ next, context }) => {
    const { assertAccess } = await import('@/lib/access.server');
    await assertAccess(context.userId, 'ai');
    return next();
  });

export const requirePremiumAccess = createMiddleware({ type: 'function' })
  .middleware([requireSupabaseAuth])
  .server(async ({ next, context }) => {
    const { assertAccess } = await import('@/lib/access.server');
    await assertAccess(context.userId, 'premium');
    return next();
  });

const claimEmail = (claims: unknown): string => {
  const value = (claims as Record<string, unknown>)['email'];
  return typeof value === 'string' ? value : '';
};

export const declareMyAge = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ birthMonth: z.string().regex(/^\d{4}-\d{2}$/), parentEmail: email.nullable() }).parse(data))
  .handler(async ({ data, context }) => {
    const { declareAge } = await import('@/lib/access.server');
    await declareAge(context.userId, claimEmail(context.claims), data.birthMonth, data.parentEmail);
    return { ok: true as const };
  });

export const askMyParentAgain = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ parentEmail: email }).parse(data))
  .handler(async ({ data, context }) => {
    const { resendToParent } = await import('@/lib/access.server');
    await resendToParent(context.userId, claimEmail(context.claims), data.parentEmail);
    return { ok: true as const };
  });

// Pages du parent : pas de compte, le jeton secret du lien fait foi.
export const readParentRequest = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => z.object({ token }).parse(data))
  .handler(async ({ data }) => (await import('@/lib/access.server')).readParentView(data.token));

export const acceptAsParent = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => z.object({ token, isParent: z.literal(true), ai: z.boolean(), premium: z.boolean() }).parse(data))
  .handler(async ({ data }) => {
    await (await import('@/lib/access.server')).saveParentChoice(data.token, { ai: data.ai, premium: data.premium });
    return { ok: true as const };
  });

export const deleteAsParent = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => z.object({ token }).parse(data))
  .handler(async ({ data }) => {
    await (await import('@/lib/access.server')).refuseAsParent(data.token);
    return { ok: true as const };
  });
