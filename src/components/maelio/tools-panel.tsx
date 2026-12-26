import { tr } from '@/lib/i18n';
import { useEffect, useRef, useState } from 'react';
import { Link, useRouteContext, useRouterState } from '@tanstack/react-router';
import { Calculator, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FormulasView } from '@/components/maelio/formulas-view';
import { CalculatorView } from '@/components/maelio/calculator-view';
import { MiniAssistant } from '@/components/maelio/mini-assistant';

type Tab = 'formules' | 'calculatrice';

/**
 * Panneau latéral « Formules & outils » : un bouton flottant l'ouvre depuis n'importe quelle page.
 * Il ne bloque pas la page (on peut continuer à écrire une note), et garde son contenu quand on le ferme.
 */
export function ToolsPanel() {
  const { user } = useRouteContext({ from: '/_authenticated' });
  const pathname = useRouterState({ select: s => s.location.pathname });
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>('formules');
  const [prefill, setPrefill] = useState<{ id: number; text: string } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (open) closeRef.current?.focus();
    else if (wasOpen.current) triggerRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  // Sur la page « Formules & outils », le contenu est déjà affiché en grand : pas de panneau.
  if (pathname === '/outils') return null;

  const tabButton = (value: Tab, label: string) => (
    <Button type="button" role="tab" aria-selected={tab === value} variant={tab === value ? 'secondary' : 'ghost'} className="flex-1" onClick={() => setTab(value)}>{label}</Button>
  );

  return (
    <>
      {!open && (
        <Button ref={triggerRef} type="button" className="fixed bottom-20 right-4 z-40 shadow-lg md:bottom-6" aria-label={tr('Ouvrir Formules et outils')} aria-expanded={false} aria-controls="tools-panel" onClick={() => setOpen(true)}>
          <Calculator/><span className="hidden sm:inline">{tr('Formules & outils')}</span>
        </Button>
      )}

      <aside
        id="tools-panel"
        aria-label={tr('Formules et outils')}
        className={`fixed inset-y-0 right-0 z-[45] flex w-full flex-col border-l bg-background shadow-xl transition-[transform,visibility] duration-200 sm:w-[26rem] ${open ? 'visible translate-x-0' : 'invisible translate-x-full'}`}
        onKeyDown={e => { if (e.key === 'Escape') setOpen(false); }}
      >
        <div className="flex items-center gap-1 border-b px-4 py-3">
          <h2 className="flex-1 text-base font-semibold">{tr('Formules & outils')}</h2>
          <Button asChild variant="ghost" size="sm"><Link to="/outils" onClick={() => setOpen(false)}>{tr('Page complète')}</Link></Button>
          <Button ref={closeRef} type="button" variant="ghost" size="icon" aria-label={tr('Fermer le panneau')} title={tr('Fermer')} onClick={() => setOpen(false)}><X size={18}/></Button>
        </div>

        <div className="flex gap-1 border-b px-3 py-2" role="tablist" aria-label={tr('Outils')}>
          {tabButton('formules', tr('Formules'))}
          {tabButton('calculatrice', tr('Calculatrice'))}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          <div hidden={tab !== 'formules'}>
            <FormulasView onExplain={text => setPrefill(p => ({ id: (p?.id ?? 0) + 1, text }))}/>
          </div>
          <div hidden={tab !== 'calculatrice'}><CalculatorView/></div>
        </div>

        <div className="shrink-0 border-t bg-card">
          <MiniAssistant userId={user.id} prefill={prefill} compact/>
        </div>
      </aside>
    </>
  );
}
