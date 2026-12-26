import { tr } from '@/lib/i18n';
import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };

const DISMISS_KEY = 'maelio-install-dismissed';

const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/** Enregistre le service worker (hors ligne) et propose d'installer Maelio sur l'appareil. */
export function PwaSetup() {
  const [installEvent, setInstallEvent] = useState<InstallEvent | null>(null);
  const [iosTip, setIosTip] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if ('serviceWorker' in navigator && import.meta.env.PROD) {
      navigator.serviceWorker.register('/sw.js').catch(() => undefined);
    }

    let dismissed = false;
    try { dismissed = localStorage.getItem(DISMISS_KEY) === '1'; } catch { dismissed = false; }
    if (dismissed || isStandalone()) return;

    setVisible(true);
    if (isIos()) setIosTip(true); // Safari sur iPhone n'a pas de bouton d'installation automatique

    const onPrompt = (event: Event) => { event.preventDefault(); setInstallEvent(event as InstallEvent); };
    const onInstalled = () => { setInstallEvent(null); setIosTip(false); setVisible(false); };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  function dismiss() {
    try { localStorage.setItem(DISMISS_KEY, '1'); } catch { /* stockage indisponible : on masque seulement pour cette visite */ }
    setVisible(false);
  }

  async function install() {
    if (!installEvent) return;
    await installEvent.prompt();
    const choice = await installEvent.userChoice;
    setInstallEvent(null);
    if (choice.outcome === 'accepted') setVisible(false);
  }

  if (!visible || (!installEvent && !iosTip)) return null;

  return (
    <div role="region" aria-label={tr('Installer Maelio')} className="fixed bottom-36 left-4 right-24 z-40 flex items-start gap-3 rounded-lg border bg-card p-3 shadow-lg sm:right-auto sm:max-w-xs md:bottom-6">
      <Download size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
      <div className="min-w-0 flex-1 space-y-2 text-sm">
        <p className="font-medium">{tr('Installe Maelio sur ton appareil')}</p>
        {installEvent ? (
          <Button type="button" size="sm" onClick={() => void install()}>{tr('Installer')}</Button>
        ) : (
          <p className="text-xs text-muted-foreground">{tr('Sur iPhone : touche le bouton Partager, puis « Sur l’écran d’accueil ».')}</p>
        )}
      </div>
      <Button type="button" variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={dismiss} aria-label={tr('Ne plus proposer l’installation')} title={tr('Fermer')}><X size={16} /></Button>
    </div>
  );
}
