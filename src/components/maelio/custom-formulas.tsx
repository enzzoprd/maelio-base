import { useId, useMemo, useState, type FormEvent } from 'react';
import { useRouteContext } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Copy, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FORMULA_SUBJECTS } from '@/lib/formulas';

type CustomFormula = { id: string; subject: string | null; name: string; formula: string; note: string | null };

/** Filtre « Mes formules » comme la bibliothèque : texte cherché + matière choisie. */
export function filterCustom(items: CustomFormula[], query: string, subject: string | null): CustomFormula[] {
  const q = query.trim().toLowerCase();
  return items.filter(f => {
    if (subject && f.subject !== subject) return false;
    if (!q) return true;
    return [f.name, f.formula, f.note ?? '', f.subject ?? ''].some(text => text.toLowerCase().includes(q));
  });
}

/** Formules ajoutées par l'élève. Elles sont privées : chacun ne voit que les siennes. */
export function CustomFormulas({ query, subject }: { query: string; subject: string | null }) {
  const { user } = useRouteContext({ from: '/_authenticated' });
  const queryClient = useQueryClient();
  const formId = useId();
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [formula, setFormula] = useState('');
  const [note, setNote] = useState('');
  const [formSubject, setFormSubject] = useState('');
  const key = ['custom-formulas', user.id];

  const { data: items = [] } = useQuery({
    queryKey: key,
    queryFn: async (): Promise<CustomFormula[]> => {
      const { data, error } = await supabase.from('custom_formulas').select('id, subject, name, formula, note').eq('user_id', user.id).order('created_at', { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const add = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from('custom_formulas').insert({ user_id: user.id, subject: formSubject || null, name: name.trim(), formula: formula.trim(), note: note.trim() || null });
      if (error) throw error;
    },
    onSuccess: () => {
      setName(''); setFormula(''); setNote(''); setAdding(false);
      void queryClient.invalidateQueries({ queryKey: key });
      toast.success('Formule ajoutée.');
    },
    onError: () => toast.error('Impossible d’ajouter la formule. Réessaie.'),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('custom_formulas').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { void queryClient.invalidateQueries({ queryKey: key }); toast.success('Formule supprimée.'); },
    onError: () => toast.error('Impossible de supprimer la formule. Réessaie.'),
  });

  const shown = useMemo(() => filterCustom(items, query, subject), [items, query, subject]);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !formula.trim()) { toast.error('Donne un nom et la formule.'); return; }
    add.mutate();
  }

  async function copy(f: CustomFormula) {
    try { await navigator.clipboard.writeText(`${f.name}\n${f.formula}`); toast.success('Formule copiée.'); }
    catch { toast.error('Copie impossible : sélectionne le texte et copie-le à la main.'); }
  }

  return (
    <section className="space-y-2" aria-label="Mes formules">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">Mes formules{items.length > 0 ? ` (${items.length})` : ''}</h3>
        <Button type="button" size="sm" variant="outline" aria-expanded={adding} aria-controls={formId} onClick={() => setAdding(v => !v)}><Plus size={14}/>Ajouter</Button>
      </div>

      {adding && (
        <form id={formId} onSubmit={submit} className="space-y-2 rounded-lg border bg-card p-3">
          <div className="space-y-1"><Label htmlFor={`${formId}-name`}>Nom</Label><Input id={`${formId}-name`} value={name} onChange={e => setName(e.target.value)} maxLength={120} placeholder="Ex. : Loi des sinus"/></div>
          <div className="space-y-1">
            <Label htmlFor={`${formId}-formula`}>Formule</Label>
            <textarea id={`${formId}-formula`} value={formula} onChange={e => setFormula(e.target.value)} maxLength={2000} rows={3} placeholder="Ex. : a / sin A = b / sin B"
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"/>
          </div>
          <div className="space-y-1"><Label htmlFor={`${formId}-note`}>Remarque (facultatif)</Label><Input id={`${formId}-note`} value={note} onChange={e => setNote(e.target.value)} maxLength={500}/></div>
          <div className="space-y-1">
            <Label htmlFor={`${formId}-subject`}>Matière (facultatif)</Label>
            <select id={`${formId}-subject`} value={formSubject} onChange={e => setFormSubject(e.target.value)} className="h-10 w-full rounded-md border bg-background px-3 text-sm">
              <option value="">Aucune</option>
              {FORMULA_SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={add.isPending}>Enregistrer</Button>
            <Button type="button" variant="ghost" onClick={() => setAdding(false)}>Annuler</Button>
          </div>
        </form>
      )}

      {items.length === 0 && !adding && <p className="text-xs text-muted-foreground">Tu n’as pas encore ajouté de formule. Appuie sur « Ajouter » pour garder ici celles de ton cours.</p>}
      {items.length > 0 && shown.length === 0 && <p className="text-xs text-muted-foreground">Aucune de tes formules ne correspond.</p>}

      <ul className="space-y-2">
        {shown.map(f => (
          <li key={f.id} className="space-y-1.5 rounded-lg border bg-card p-3">
            <p className="text-xs text-muted-foreground">Ma formule{f.subject ? ` · ${f.subject}` : ''}</p>
            <h4 className="text-sm font-semibold">{f.name}</h4>
            <pre className="whitespace-pre-wrap break-words rounded-md bg-muted px-3 py-2 font-sans text-sm leading-relaxed">{f.formula}</pre>
            {f.note && <p className="text-xs text-muted-foreground">{f.note}</p>}
            <div className="flex flex-wrap gap-1">
              <Button type="button" variant="ghost" size="sm" onClick={() => void copy(f)} aria-label={`Copier la formule ${f.name}`}><Copy size={14}/>Copier</Button>
              <Button type="button" variant="ghost" size="sm" disabled={remove.isPending} onClick={() => remove.mutate(f.id)} aria-label={`Supprimer la formule ${f.name}`}><Trash2 size={14}/>Supprimer</Button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
