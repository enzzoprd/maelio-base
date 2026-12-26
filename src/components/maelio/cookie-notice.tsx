import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';

const KEY = 'maelio-cookie-notice-v1';

/**
 * Information sur les cookies et le stockage local. Maelio n'utilise aujourd'hui que le stockage indispensable
 * (connexion, préférences) : pas de publicité ni de suivi. Si un réseau de pub ou un outil de mesure est ajouté un jour,
 * ce bandeau devra proposer « Accepter / Refuser » AVANT tout chargement de ces services.
 */
export function CookieNotice() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    try { setVisible(window.localStorage.getItem(KEY) !== 'ok'); } catch { setVisible(true); }
  }, []);
  if (!visible) return null;

  function accept() {
    try { window.localStorage.setItem(KEY, 'ok'); } catch { /* ignoré */ }
    setVisible(false);
  }

  return (
    <div role="region" aria-label="Cookies" className="fixed inset-x-3 bottom-[4.75rem] z-50 mx-auto max-w-xl rounded-lg border bg-card p-4 shadow-lg md:bottom-4">
      <p className="text-sm">
        Maelio utilise uniquement le stockage indispensable à son fonctionnement (ta connexion et tes réglages). Pas de publicité, pas de suivi.{' '}
        <a href="/confidentialite" className="font-medium underline underline-offset-2">En savoir plus</a>
      </p>
      <div className="mt-3 flex justify-end"><Button type="button" size="sm" onClick={accept}>J’ai compris</Button></div>
    </div>
  );
}
