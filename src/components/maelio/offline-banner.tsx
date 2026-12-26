import { tr } from '@/lib/i18n';
import { useSyncExternalStore } from 'react';

const subscribe = (notify: () => void) => {
  window.addEventListener('online', notify);
  window.addEventListener('offline', notify);
  return () => { window.removeEventListener('online', notify); window.removeEventListener('offline', notify); };
};

/** Prévient quand la connexion est coupée, au lieu de laisser une page qui charge sans fin. */
export function OfflineBanner() {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
  return (
    <div role="status" aria-live="polite">
      {!online && <p className="fixed inset-x-0 top-0 z-[60] bg-foreground px-4 py-2 text-center text-sm text-background">{tr('Tu es hors ligne. Ce que tu écris ne sera enregistré qu’au retour de la connexion : garde la page ouverte.')}</p>}
    </div>
  );
}
