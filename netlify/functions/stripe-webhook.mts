// Reçoit les événements de Stripe (paiement réussi, renouvellement, résiliation…) et met à jour la table « subscriptions ».
// Adresse à enregistrer dans Stripe : https://<ton-site>/.netlify/functions/stripe-webhook
import { createClient } from '@supabase/supabase-js';
import { createHmac, timingSafeEqual } from 'node:crypto';

type StripeSubscription = {
  id: string;
  customer: string;
  status: string;
  cancel_at_period_end?: boolean;
  cancel_at?: number | null;
  current_period_end?: number;
  items?: { data?: { current_period_end?: number }[] };
  metadata?: Record<string, string>;
};

const TOLERANCE_SECONDS = 300;

function validSignature(payload: string, header: string, secret: string): boolean {
  const parts = header.split(',').map(part => part.trim().split('=') as [string, string]);
  const timestamp = parts.find(([key]) => key === 't')?.[1];
  const signatures = parts.filter(([key]) => key === 'v1').map(([, value]) => value);
  if (!timestamp || signatures.length === 0) return false;
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > TOLERANCE_SECONDS) return false;
  const expected = createHmac('sha256', secret).update(`${timestamp}.${payload}`).digest();
  return signatures.some(signature => {
    const candidate = Buffer.from(signature, 'hex');
    return candidate.length === expected.length && timingSafeEqual(candidate, expected);
  });
}

async function stripeGet<T>(path: string, key: string): Promise<T> {
  const response = await fetch(`https://api.stripe.com/v1/${path}`, { headers: { Authorization: `Bearer ${key}` } });
  if (!response.ok) throw new Error(`Stripe a répondu ${response.status}`);
  return (await response.json()) as T;
}

export default async (request: Request): Promise<Response> => {
  if (request.method !== 'POST') return new Response('Méthode non autorisée', { status: 405 });

  const webhookSecret = process.env['STRIPE_WEBHOOK_SECRET'];
  const stripeKey = process.env['STRIPE_SECRET_KEY'];
  const supabaseUrl = process.env['SUPABASE_URL'];
  const serviceKey = process.env['SUPABASE_SERVICE_ROLE_KEY'];
  if (!webhookSecret || !stripeKey || !supabaseUrl || !serviceKey) {
    console.error('[stripe-webhook] configuration incomplète');
    return new Response('Configuration incomplète', { status: 500 });
  }

  const payload = await request.text();
  if (!validSignature(payload, request.headers.get('stripe-signature') ?? '', webhookSecret)) {
    return new Response('Signature invalide', { status: 400 });
  }

  const event = JSON.parse(payload) as { type: string; data: { object: Record<string, unknown> } };
  const db = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });

  async function save(subscription: StripeSubscription, fallbackUserId: string | null) {
    let userId = subscription.metadata?.['user_id'] ?? fallbackUserId;
    if (!userId) {
      const { data } = await db.from('subscriptions').select('user_id').eq('stripe_customer_id', subscription.customer).maybeSingle();
      userId = (data as { user_id: string } | null)?.user_id ?? null;
    }
    if (!userId) {
      console.error('[stripe-webhook] abonnement sans utilisateur', subscription.id);
      return;
    }
    const periodEnd = subscription.current_period_end ?? subscription.items?.data?.[0]?.current_period_end;
    const { error } = await db.from('subscriptions').upsert(
      {
        user_id: userId,
        stripe_customer_id: subscription.customer,
        stripe_subscription_id: subscription.id,
        status: subscription.status,
        current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
        cancel_at_period_end: Boolean(subscription.cancel_at_period_end) || subscription.cancel_at != null,
        source: 'stripe',
      },
      { onConflict: 'user_id' },
    );
    // Compte supprimé entre-temps : un abonnement terminé n'a plus rien à enregistrer (23503 = l'utilisateur n'existe plus).
    if (error?.code === '23503' && ['canceled', 'incomplete_expired'].includes(subscription.status)) return;
    if (error) throw new Error(error.message);
  }

  try {
    const object = event.data.object;
    if (event.type === 'checkout.session.completed') {
      if (object['mode'] === 'subscription' && typeof object['subscription'] === 'string') {
        const subscription = await stripeGet<StripeSubscription>(`subscriptions/${object['subscription']}`, stripeKey);
        await save(subscription, typeof object['client_reference_id'] === 'string' ? object['client_reference_id'] : null);
      }
    } else if (['customer.subscription.created', 'customer.subscription.updated', 'customer.subscription.deleted'].includes(event.type)) {
      await save(object as unknown as StripeSubscription, null);
    }
  } catch (error) {
    console.error('[stripe-webhook] échec du traitement', event.type, error instanceof Error ? error.message : 'erreur inconnue');
    return new Response('Erreur de traitement', { status: 500 }); // Stripe réessaiera automatiquement
  }
  return new Response('ok', { status: 200 });
};

