import { tr } from '@/lib/i18n';
import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { PageSkeleton } from '@/components/maelio/visuals';
import { FormulasView } from '@/components/maelio/formulas-view';
import { CalculatorView } from '@/components/maelio/calculator-view';
import { MiniAssistant } from '@/components/maelio/mini-assistant';
import { pageHead } from '@/lib/maelio';

export const Route = createFileRoute('/_authenticated/outils')({
  head: () => pageHead(tr('Formules & Outils'), tr('Formules, calculatrice scientifique et assistance IA.')),
  component: ToolsPage,
  pendingComponent: PageSkeleton,
});

type Tab = 'formules' | 'calculatrice';

function ToolsPage() {
  const { user } = Route.useRouteContext();
  const [tab, setTab] = useState<Tab>('formules');
  const [prefill, setPrefill] = useState<{ id: number; text: string } | null>(null);

  return (
    <div className="page">
      <div className="page-intro">
        <div>
          <div className="eyebrow">{tr('MON ESPACE MAELIO')}</div>
          <h1>{tr('Formules & Outils')}</h1>
          <p className="intro-sub">{tr('Formules, calculatrice scientifique et assistance IA.')}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="min-w-0 space-y-3">
          <div className="flex gap-1" role="tablist" aria-label={tr('Outils')}>
            <Button type="button" role="tab" aria-selected={tab === 'formules'} variant={tab === 'formules' ? 'secondary' : 'outline'} onClick={() => setTab('formules')}>{tr('Formules')}</Button>
            <Button type="button" role="tab" aria-selected={tab === 'calculatrice'} variant={tab === 'calculatrice' ? 'secondary' : 'outline'} onClick={() => setTab('calculatrice')}>{tr('Calculatrice')}</Button>
          </div>
          <div hidden={tab !== 'formules'}><FormulasView onExplain={text => setPrefill(p => ({ id: (p?.id ?? 0) + 1, text }))}/></div>
          <div hidden={tab !== 'calculatrice'} className="max-w-md"><CalculatorView/></div>
        </div>

        <aside className="h-fit rounded-lg border bg-card lg:sticky lg:top-4">
          <MiniAssistant userId={user.id} prefill={prefill}/>
        </aside>
      </div>
      <p className="mt-6 text-xs text-muted-foreground">{tr('Sur les autres pages, le bouton « Formules & outils » en bas à droite ouvre ces outils dans un panneau latéral, sans quitter ta page.')}</p>
    </div>
  );
}
