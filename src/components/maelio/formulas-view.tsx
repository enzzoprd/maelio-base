import { tr } from '@/lib/i18n';
import { useId, useMemo, useState } from 'react';
import { Copy, Search, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CustomFormulas } from '@/components/maelio/custom-formulas';
import { FORMULA_SUBJECTS, searchFormulas, type FormulaSubject } from '@/lib/formulas';

/** Bibliothèque de formules : recherche + filtre par matière. `onExplain` pré-remplit une question pour l'assistant. */
export function FormulasView({ onExplain }: { onExplain?: (text: string) => void }) {
  const searchId = useId();
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState<FormulaSubject | null>(null);
  const results = useMemo(() => searchFormulas(query, subject), [query, subject]);

  async function copy(name: string, formula: string) {
    try { await navigator.clipboard.writeText(`${name}\n${formula}`); toast.success(tr('Formule copiée.')); }
    catch { toast.error(tr('Copie impossible : sélectionne le texte et copie-le à la main.')); }
  }

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor={searchId} className="sr-only">{tr('Chercher une formule')}</Label>
        <div className="relative">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden="true"/>
          <Input id={searchId} type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={tr('Chercher : dérivée, pH, Ohm, Pythagore…')} className="pl-9"/>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label={tr('Filtrer par matière')}>
        <Button type="button" size="sm" variant={subject === null ? 'secondary' : 'outline'} aria-pressed={subject === null} onClick={() => setSubject(null)}>{tr('Tout')}</Button>
        {FORMULA_SUBJECTS.map(s => (
          <Button key={s} type="button" size="sm" variant={subject === s ? 'secondary' : 'outline'} aria-pressed={subject === s} onClick={() => setSubject(subject === s ? null : s)}>{tr(s)}</Button>
        ))}
      </div>

      <p className="text-xs text-muted-foreground" role="status" aria-live="polite">
        {results.length === 0 ? tr('Aucune formule ne correspond.') : `${results.length} formule${results.length > 1 ? 's' : ''}`}
      </p>

      <CustomFormulas query={query} subject={subject}/>

      <ul className="space-y-2">
        {results.map(f => ({ ...f, name: tr(f.name), formula: tr(f.formula), note: f.note && tr(f.note) })).map(f => (
          <li key={f.id} className="space-y-1.5 rounded-lg border bg-card p-3">
            <p className="text-xs text-muted-foreground">{tr(f.subject)} · {tr(f.topic)}</p>
            <h3 className="text-sm font-semibold">{f.name}</h3>
            <pre className="whitespace-pre-wrap break-words rounded-md bg-muted px-3 py-2 font-sans text-sm leading-relaxed">{f.formula}</pre>
            {f.note && <p className="text-xs text-muted-foreground">{f.note}</p>}
            <div className="flex flex-wrap gap-1">
              <Button type="button" variant="ghost" size="sm" onClick={() => void copy(f.name, f.formula)} aria-label={tr('Copier la formule {0}', f.name)}><Copy size={14}/>{tr('Copier')}</Button>
              {onExplain && (
                <Button type="button" variant="ghost" size="sm" onClick={() => onExplain(tr('Explique-moi simplement cette formule et donne un exemple : {0}\n{1}', f.name, f.formula))} aria-label={tr('Demander à l’IA d’expliquer {0}', f.name)}><Sparkles size={14}/>{tr('Expliquer avec l’IA')}</Button>
              )}
            </div>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">{tr('Formules de niveau lycée et début d’études supérieures. En cas de doute, ton cours fait foi (les notations peuvent varier).')}</p>
    </div>
  );
}
