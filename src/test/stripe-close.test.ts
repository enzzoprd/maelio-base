import { afterEach, describe, expect, it, vi } from 'vitest';
import { hasRunningSubscription, openCheckoutUrl, stopStripeBilling } from '@/lib/stripe-close';

type Item = { id: string; status?: string; url?: string };

function fakeStripe({ sessions = [], subscriptions = [], failOn }: { sessions?: Item[]; subscriptions?: Item[][]; failOn?: string }) {
  const calls: string[] = [];
  let page = 0;
  vi.stubGlobal('fetch', vi.fn(async (url: string, init: RequestInit) => {
    const path = url.replace('https://api.stripe.com/v1/', '');
    calls.push(`${init.method} ${path}`);
    if (failOn && path.startsWith(failOn) && init.method !== 'GET') return new Response('{}', { status: 500 });
    if (init.method !== 'GET') return Response.json({});
    if (path.startsWith('checkout/sessions')) return Response.json({ data: sessions, has_more: false });
    const data = subscriptions[page++] ?? [];
    return Response.json({ data, has_more: page < subscriptions.length });
  }));
  return calls;
}

afterEach(() => vi.unstubAllGlobals());

describe('stopStripeBilling', () => {
  it('ferme les paiements ouverts puis résilie les abonnements encore en cours', async () => {
    const calls = fakeStripe({
      sessions: [{ id: 'cs_1' }],
      subscriptions: [[{ id: 'sub_1', status: 'active' }, { id: 'sub_2', status: 'canceled' }], [{ id: 'sub_3', status: 'past_due' }]],
    });
    await stopStripeBilling('sk_test', 'cus_1');
    expect(calls.filter(c => !c.startsWith('GET'))).toEqual(['POST checkout/sessions/cs_1/expire', 'DELETE subscriptions/sub_1', 'DELETE subscriptions/sub_3']);
    expect(calls.some(c => c.includes('starting_after=sub_2'))).toBe(true);
  });

  it('ne fait rien pour un client sans abonnement', async () => {
    const calls = fakeStripe({});
    await stopStripeBilling('sk_test', 'cus_1');
    expect(calls.every(c => c.startsWith('GET'))).toBe(true);
  });

  it('signale l’échec pour que le compte ne soit pas supprimé', async () => {
    fakeStripe({ subscriptions: [[{ id: 'sub_1', status: 'active' }]], failOn: 'subscriptions/' });
    await expect(stopStripeBilling('sk_test', 'cus_1')).rejects.toThrow('500');
  });
});

describe('protection contre le double abonnement', () => {
  it('repère un abonnement en cours', async () => {
    fakeStripe({ subscriptions: [[{ id: 'sub_1', status: 'canceled' }, { id: 'sub_2', status: 'active' }]] });
    expect(await hasRunningSubscription('sk_test', 'cus_1')).toBe(true);
  });

  it('ignore un abonnement terminé', async () => {
    fakeStripe({ subscriptions: [[{ id: 'sub_1', status: 'canceled' }]] });
    expect(await hasRunningSubscription('sk_test', 'cus_1')).toBe(false);
  });

  it('réutilise la page de paiement déjà ouverte', async () => {
    fakeStripe({ sessions: [{ id: 'cs_1', url: 'https://checkout.stripe.com/c/1' }] });
    expect(await openCheckoutUrl('sk_test', 'cus_1')).toBe('https://checkout.stripe.com/c/1');
    fakeStripe({});
    expect(await openCheckoutUrl('sk_test', 'cus_1')).toBeNull();
  });
});
