import { dateLocale, tr } from '@/lib/i18n';
import { useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { toast } from 'sonner';
import { Check, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { DAILY_FREE_CREDITS, DAILY_PREMIUM_CREDITS } from '@/lib/credits';
import { isPremium, subscriptionQuery } from '@/lib/plan';
import { cancelSubscription, createCheckout, resumeSubscription } from '@/lib/billing.functions';
import { humanError } from '@/lib/human-error';

const formatDay = (iso: string) => new Date(iso).toLocaleDateString(dateLocale(), { day: 'numeric', month: 'long', year: 'numeric' });

/** Carte « Abonnement » des Paramètres : offre gratuite ou Premium (paiement sécurisé par Stripe). */
export function PlanCard({ userId }: { userId: string }) {
  const queryClient = useQueryClient();
  const justPaid = useRef(typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('abonnement') === 'ok').current;
  const { data: sub } = useQuery({
    ...subscriptionQuery(userId),
    // Juste après un paiement, on attend quelques secondes que Stripe confirme l'abonnement.
    refetchInterval: query => (justPaid && !isPremium(query.state.data) && query.state.dataUpdateCount < 20 ? 2500 : false),
  });
  const [busy, setBusy] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const premium = isPremium(sub);
  const manual = sub?.source === 'manual';

  async function run(action: () => Promise<unknown>, success?: string) {
    setBusy(true);
    try {
      await action();
      if (success) toast.success(success);
      await queryClient.invalidateQueries({ queryKey: ['subscription', userId] });
      void queryClient.invalidateQueries({ queryKey: ['credit-limit', userId] });
      void queryClient.invalidateQueries({ queryKey: ['ai-credits', userId] });
    } catch (e) {
      toast.error(humanError(e, tr('Une erreur est survenue. Réessaie.')));
    } finally {
      setBusy(false);
    }
  }

  async function subscribe() {
    setBusy(true);
    try {
      const { url } = await createCheckout();
      window.location.assign(url);
    } catch (e) {
      toast.error(humanError(e, tr('Impossible d’ouvrir la page de paiement.')));
      setBusy(false);
    }
  }

  return (
    <section className="rounded-lg border bg-card p-6" aria-labelledby="plan-title">
      <h2 id="plan-title" className="flex items-center gap-2 text-lg font-semibold">
        {tr('Abonnement ')}{premium && <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary"><Sparkles size={12} aria-hidden="true"/>{tr('Premium')}</span>}
      </h2>

      {justPaid && !premium && <p role="status" className="mt-2 rounded-md bg-muted p-3 text-sm">{tr('Paiement reçu : ton abonnement s’active dans quelques instants…')}</p>}
      {new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '').get('abonnement') === 'annule' && !premium && (
        <p role="status" className="mt-2 rounded-md bg-muted p-3 text-sm">{tr('Paiement annulé : aucun montant n’a été débité.')}</p>
      )}

      {premium ? (
        <div className="mt-3 space-y-3 text-sm">
          <p>
            {manual ? tr('Premium offert.') : sub?.cancel_at_period_end ? tr('Ton abonnement Premium est résilié.') : tr('Ton abonnement Premium est actif.')}{' '}
            {sub?.current_period_end && (sub.cancel_at_period_end
              ? <>{tr('Tu gardes tes avantages jusqu’au ')}<strong>{formatDay(sub.current_period_end)}</strong>.</>
              : !manual && <>{tr('Prochain paiement le ')}<strong>{formatDay(sub.current_period_end)}</strong>.</>)}
          </p>
          <ul className="space-y-1">
            <li className="flex items-center gap-2"><Check size={16} className="text-primary" aria-hidden="true"/>{DAILY_PREMIUM_CREDITS}{tr(' crédits par jour pour l’assistant et le scanner')}</li>
            <li className="flex items-center gap-2"><Check size={16} className="text-primary" aria-hidden="true"/>{DAILY_PREMIUM_CREDITS}{tr(' crédits par jour pour les Révisions')}</li>
          </ul>
          {!manual && (sub?.cancel_at_period_end
            ? <Button variant="outline" disabled={busy} onClick={() => void run(() => resumeSubscription(), tr('Résiliation annulée : ton abonnement continue.'))}>{tr('Reprendre mon abonnement')}</Button>
            : <Button variant="outline" disabled={busy} onClick={() => setConfirmCancel(true)}>{tr('Résilier mon abonnement')}</Button>)}
        </div>
      ) : (
        <div className="mt-3 space-y-3 text-sm">
          <p>{tr('Tu utilises l’offre gratuite : ')}{DAILY_FREE_CREDITS}{tr(' crédits par jour pour l’assistant et le scanner, et ')}{DAILY_FREE_CREDITS}{tr(' pour les Révisions.')}</p>
          <div className="rounded-md border p-4">
            <p className="font-medium">{tr('Maelio Premium : 4,99 € par mois')}</p>
            <ul className="mt-2 space-y-1">
              <li className="flex items-center gap-2"><Check size={16} className="text-primary" aria-hidden="true"/>{DAILY_PREMIUM_CREDITS}{tr(' crédits par jour pour l’assistant et le scanner')}</li>
              <li className="flex items-center gap-2"><Check size={16} className="text-primary" aria-hidden="true"/>{DAILY_PREMIUM_CREDITS}{tr(' crédits par jour pour les Révisions')}</li>
              <li className="flex items-center gap-2"><Check size={16} className="text-primary" aria-hidden="true"/>{tr('Sans engagement, résiliable à tout moment')}</li>
            </ul>
            <Button className="mt-4" disabled={busy} onClick={() => void subscribe()}>{busy ? tr('Un instant…') : tr('Passer à Premium')}</Button>
            <p className="mt-3 text-xs text-muted-foreground">
              {tr('Paiement sécurisé par Stripe : Maelio ne voit ni ne stocke ta carte bancaire. Si tu as moins de 18 ans, demande l’accord d’un parent. Détails dans les ')}<Link to="/conditions" className="underline">{tr('conditions d’utilisation')}</Link>.
            </p>
          </div>
        </div>
      )}

      <AlertDialog open={confirmCancel} onOpenChange={o => { if (!busy) setConfirmCancel(o); }}>
        <AlertDialogContent>
          <AlertDialogTitle>{tr('Résilier ton abonnement Premium ?')}</AlertDialogTitle>
          <AlertDialogDescription>
            {tr('Tu gardes Premium jusqu’à la fin de la période déjà payée')}{sub?.current_period_end ? ` (${formatDay(sub.current_period_end)})` : ''}{tr(', puis tu repasses à l’offre gratuite. Tu pourras annuler la résiliation avant cette date.')}
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>{tr('Garder Premium')}</AlertDialogCancel>
            <AlertDialogAction disabled={busy} onClick={e => { e.preventDefault(); void run(() => cancelSubscription(), tr('Abonnement résilié : Premium reste actif jusqu’à la fin de la période.')).then(() => setConfirmCancel(false)); }}>{tr('Résilier')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
