type StripeItem = { id: string; status?: string; url?: string | null };
type StripeList = { data?: StripeItem[]; has_more?: boolean };

const ENDED = ['canceled', 'incomplete_expired'];

async function call(key: string, method: 'GET' | 'POST' | 'DELETE', path: string): Promise<StripeList> {
  const response = await fetch(`https://api.stripe.com/v1/${path}`, {
    method,
    headers: { Authorization: `Bearer ${key}` },
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`Stripe a répondu ${response.status}`);
  return (await response.json()) as StripeList;
}

async function listAll(key: string, path: string) {
  const found: StripeItem[] = [];
  for (;;) {
    const last = found.at(-1);
    const page = await call(key, 'GET', `${path}&limit=100${last ? `&starting_after=${encodeURIComponent(last.id)}` : ''}`);
    const items = page.data ?? [];
    found.push(...items);
    if (!page.has_more || items.length === 0) return found;
  }
}

/** Vrai si Stripe connaît déjà un abonnement en cours pour ce client. */
export async function hasRunningSubscription(key: string, customerId: string): Promise<boolean> {
  const running = ['active', 'trialing', 'past_due', 'unpaid', 'paused'];
  return (await listAll(key, `subscriptions?customer=${encodeURIComponent(customerId)}&status=all`)).some(s => running.includes(s.status ?? ''));
}

/** Adresse de la page de paiement déjà ouverte par ce client, s'il y en a une. */
export async function openCheckoutUrl(key: string, customerId: string): Promise<string | null> {
  const sessions = await listAll(key, `checkout/sessions?customer=${encodeURIComponent(customerId)}&status=open`);
  return sessions.find(s => s.url)?.url ?? null;
}

/**
 * Arrête tout prélèvement futur d'un client Stripe : ferme ses pages de paiement encore ouvertes,
 * puis résilie immédiatement ses abonnements. Lance une erreur si une étape échoue.
 * Peut être relancée sans risque : ce qui est déjà terminé est ignoré.
 */
export async function stopStripeBilling(key: string, customerId: string): Promise<void> {
  const customer = encodeURIComponent(customerId);
  // Les pages de paiement d'abord, pour qu'aucun nouvel abonnement n'apparaisse ensuite.
  for (const session of await listAll(key, `checkout/sessions?customer=${customer}&status=open`)) {
    await call(key, 'POST', `checkout/sessions/${encodeURIComponent(session.id)}/expire`);
  }
  for (const subscription of await listAll(key, `subscriptions?customer=${customer}&status=all`)) {
    if (ENDED.includes(subscription.status ?? '')) continue;
    await call(key, 'DELETE', `subscriptions/${encodeURIComponent(subscription.id)}`);
  }
}
