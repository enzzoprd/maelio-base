/** Crédits IA gratuits par jour (le palier Premium viendra plus tard). */
export const DAILY_FREE_CREDITS = 5;

/** Crédits IA par jour avec l'abonnement Premium (par réserve : assistant + scanner, et Révisions). */
export const DAILY_PREMIUM_CREDITS = 10;

/** Date du jour à Paris, au format AAAA-MM-JJ : c'est la journée utilisée pour compter les crédits. */
export function parisToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

/** Réserves de crédits : « ai » = assistant + scanner, « transform » = Transformer (5 par jour chacune). */
export type CreditPool = 'ai' | 'transform';
