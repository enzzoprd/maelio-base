import { useState } from 'react';
import { Languages } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getLang, reloadPage, setLang } from '@/lib/i18n';

/** Passe le site en anglais, ou le remet en français. Le nom affiché est celui de la langue proposée. */
export function LangButton({ compact = false }: { compact?: boolean }) {
  const [busy, setBusy] = useState(false);
  const next = getLang() === 'en' ? 'fr' : 'en';
  const label = next === 'en' ? 'Switch to English' : 'Passer en français';

  function change() {
    setBusy(true);
    setLang(next);
    // Le chapitre en cours s'enregistre 0,8 s après la dernière frappe : on lui laisse le temps avant de recharger.
    window.setTimeout(() => reloadPage(), window.location.pathname.startsWith('/matieres/') ? 1500 : 0);
  }

  return (
    <Button type="button" variant="ghost" size={compact ? 'icon' : 'sm'} lang={next} aria-label={`${compact ? next.toUpperCase() : next === 'en' ? 'English' : 'Français'} : ${label}`} title={label} disabled={busy} onClick={change}>
      {compact ? <span className="text-sm font-semibold">{next.toUpperCase()}</span> : <><Languages aria-hidden="true" />{next === 'en' ? 'English' : 'Français'}</>}
    </Button>
  );
}
