import { getLang, tr } from '@/lib/i18n';
import { createServerFn } from '@tanstack/react-start';
import type { SupabaseClient } from '@supabase/supabase-js';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { requirePremiumAccess } from '@/lib/access.functions';
import { hasRunningSubscription, openCheckoutUrl } from '@/lib/stripe-close';

const PRICE_CENTS = 499; // 4,99 € par mois
const ALREADY = 'Tu es déjà abonné à Premium.';
const NOT_READY = 'Les paiements ne sont pas encore disponibles. Réessaie plus tard.';

type StripeObject = Record<string, unknown> & { id?: string; url?: string; error?: { message?: string } };

async function stripe(key: string, path: string, params: Record<string, string>, idempotencyKey?: string): Promise<StripeObject> {
  const response = await fetch(`https://api.stripe.com/v1/${path}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/x-www-form-urlencoded', ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}) },
    body: new URLSearchParams(params),
    signal: AbortSignal.timeout(20_000),
  });
  const json = (await response.json()) as StripeObject;
  if (!response.ok) throw new Error(`Stripe : ${json.error?.message ?? response.status}`);
  return json;
}

function siteUrl(): string {
  return (process.env['URL'] || 'https://maelio.netlify.app').replace(/\/$/, '');
}

type SubscriptionRow = { stripe_customer_id: string | null; stripe_subscription_id: string | null; status: string; source: string } | null;

async function adminAndRow(userId: string) {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const admin = supabaseAdmin as unknown as SupabaseClient;
  const { data } = await admin.from('subscriptions').select('stripe_customer_id, stripe_subscription_id, status, source').eq('user_id', userId).maybeSingle();
  return { admin, row: (data ?? null) as SubscriptionRow };
}

/** Ouvre la page de paiement sécurisée de Stripe (abonnement mensuel Premium). */
export const createCheckout = createServerFn({ method: 'POST' })
  .middleware([requirePremiumAccess])
  .handler(async ({ context }) => {
    const key = process.env['STRIPE_SECRET_KEY'];
    if (!key) throw new Error(NOT_READY);
    const userId = context.userId;
    const { admin, row } = await adminAndRow(userId);
    if (row && ['active', 'trialing'].includes(row.status)) throw new Error(ALREADY);

    try {
      let customerId = row?.stripe_customer_id ?? null;
      if (!customerId) {
        const { data: authUser } = await admin.auth.admin.getUserById(userId);
        const customer = await stripe(key, 'customers', {
          ...(authUser.user?.email ? { email: authUser.user.email } : {}),
          'metadata[user_id]': userId,
        }, `client-${userId}`);
        customerId = String(customer.id);
        const { error } = await admin.from('subscriptions').upsert({ user_id: userId, stripe_customer_id: customerId, status: 'incomplete', source: 'stripe' }, { onConflict: 'user_id' });
        if (error) throw new Error(error.message);
      } else {
        // Évite un double abonnement (deux onglets, ou confirmation de Stripe pas encore arrivée).
        if (await hasRunningSubscription(key, customerId)) throw new Error(ALREADY);
        const url = await openCheckoutUrl(key, customerId);
        if (url) return { url };
      }

      const base = siteUrl();
      const session = await stripe(key, 'checkout/sessions', {
        mode: 'subscription',
        customer: customerId,
        client_reference_id: userId,
        locale: getLang(),
        success_url: `${base}/parametres?abonnement=ok`,
        cancel_url: `${base}/parametres?abonnement=annule`,
        'line_items[0][quantity]': '1',
        'line_items[0][price_data][currency]': 'eur',
        'line_items[0][price_data][unit_amount]': String(PRICE_CENTS),
        'line_items[0][price_data][recurring][interval]': 'month',
        'line_items[0][price_data][product_data][name]': 'Maelio Premium',
        'line_items[0][price_data][product_data][description]': tr('10 crédits IA par jour pour l’assistant et le scanner, 10 pour les Révisions'),
        'subscription_data[metadata][user_id]': userId,
        'custom_text[submit][message]':
          tr('Abonnement mensuel reconductible, résiliable à tout moment depuis Paramètres. Tu demandes l’accès immédiat à Premium : si tu te rétractes dans les 14 jours, tu ne paieras que la part du service déjà utilisée.'),
        // Deux clics simultanés ouvrent la même page de paiement.
      }, `paiement-${getLang()}-${userId}-${Math.floor(Date.now() / 60_000)}`);
      if (typeof session.url !== 'string') throw new Error('pas d’adresse de paiement');
      return { url: session.url };
    } catch (error) {
      if (error instanceof Error && error.message === ALREADY) throw error;
      console.error('[createCheckout] échec', error instanceof Error ? error.message : 'erreur inconnue');
      throw new Error('Impossible d’ouvrir la page de paiement pour le moment. Réessaie plus tard.');
    }
  });

async function setCancel(userId: string, cancel: boolean) {
  const key = process.env['STRIPE_SECRET_KEY'];
  if (!key) throw new Error(NOT_READY);
  const { admin, row } = await adminAndRow(userId);
  if (!row?.stripe_subscription_id || row.source !== 'stripe') throw new Error('Aucun abonnement à modifier.');
  try {
    const updated = await stripe(key, `subscriptions/${row.stripe_subscription_id}`, { cancel_at_period_end: cancel ? 'true' : 'false' });
    await admin.from('subscriptions').update({ cancel_at_period_end: Boolean(updated['cancel_at_period_end']) }).eq('user_id', userId);
  } catch (error) {
    console.error('[setCancel] échec', error instanceof Error ? error.message : 'erreur inconnue');
    throw new Error('La modification de l’abonnement a échoué. Réessaie plus tard.');
  }
}

/** Résilie à la fin de la période déjà payée (l'accès Premium continue jusque-là). */
export const cancelSubscription = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => { await setCancel(context.userId, true); return { ok: true as const }; });

/** Annule la résiliation programmée. */
export const resumeSubscription = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => { await setCancel(context.userId, false); return { ok: true as const }; });
