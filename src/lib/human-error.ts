/** Transforme une erreur technique en phrase compréhensible. Les messages écrits en français par notre serveur passent tels quels. */
export function humanError(error: unknown, fallback = 'Une erreur est survenue. Réessaie.'): string {
  const message = error instanceof Error ? error.message.trim() : '';
  const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
  if (offline || /failed to fetch|networkerror|load failed|fetch failed|network request failed/i.test(message)) return 'Connexion internet perdue. Vérifie ta connexion, puis réessaie.';
  if (/^unauthorized/i.test(message)) return 'Ta session a expiré. Reconnecte-toi, puis réessaie.';
  // Refus de validation (liste JSON) ou page d'erreur HTML : jamais montrés tels quels.
  if (/^[[{]/.test(message)) return /email/i.test(message) ? 'Cette adresse e-mail n’est pas valide.' : 'Vérifie ce que tu as saisi, puis réessaie.';
  if (!message || message.startsWith('<') || message.length > 300) return fallback;
  // Nos messages sont en français ; un message technique anglais est remplacé.
  if (/\b(error|undefined|null|cannot|unexpected|invalid|is not|timeout|aborted|status code|jwt|expired|denied|violates|relation|failed)\b/i.test(message)) return fallback;
  return message;
}
