import { tr } from '@/lib/i18n';
import { useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { isoDay } from '@/lib/workspace';

export type QuickKind = 'note' | 'memo' | 'homework';

const TEXT: Record<QuickKind, { button: string; title: string; hint: string; label: string; done: string; key: string }> = {
  note: { button: 'Nouvelle note', title: 'Nouvelle note', hint: 'Tu pourras écrire son contenu dans la page Notes.', label: 'Titre de la note', done: 'Note créée.', key: 'notes' },
  memo: { button: 'Nouveau mémo', title: 'Nouveau mémo', hint: 'Tu pourras le compléter dans la page Mémos.', label: 'Titre du mémo', done: 'Mémo créé.', key: 'memos' },
  homework: { button: 'Nouveau devoir', title: 'Nouveau devoir', hint: 'Indique ce que tu dois faire et pour quand.', label: 'Intitulé du devoir', done: 'Devoir ajouté.', key: 'homework' },
};

function tomorrow(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return isoDay(d);
}

/** Bouton + petite fenêtre pour créer une note, un mémo ou un devoir déjà rangé dans la matière. */
export function QuickAdd({ kind, userId, subjectId }: { kind: QuickKind; userId: string; subjectId: string }) {
  const queryClient = useQueryClient();
  const text = TEXT[kind];
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [due, setDue] = useState(tomorrow());
  const [busy, setBusy] = useState(false);

  function show() { setTitle(''); setDue(tomorrow()); setOpen(true); }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const value = title.trim();
    if (!value) { toast.error(tr('Donne un titre.')); return; }
    if (kind === 'homework' && !/^\d{4}-\d{2}-\d{2}$/.test(due)) { toast.error(tr('Choisis une date.')); return; }
    setBusy(true);
    const base = { user_id: userId, subject_id: subjectId, title: value.slice(0, 200) };
    const { error } = kind === 'note'
      ? await supabase.from('notes').insert(base)
      : kind === 'memo'
        ? await supabase.from('memos').insert(base)
        : await supabase.from('homework').insert({ ...base, due_date: due });
    setBusy(false);
    if (error) { toast.error(tr('Impossible de créer l’élément. Réessaie.')); return; }
    toast.success(tr(text.done));
    setOpen(false);
    queryClient.invalidateQueries({ queryKey: [text.key, userId] });
  }

  return (
    <>
      <Button type="button" size="sm" onClick={show}><Plus/>{tr(text.button)}</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogTitle>{tr(text.title)}</DialogTitle>
          <DialogDescription>{tr(text.hint)}</DialogDescription>
          <form onSubmit={submit} className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor={`quick-${kind}-title`}>{tr(text.label)}</Label>
              <Input id={`quick-${kind}-title`} value={title} onChange={e => setTitle(e.target.value)} maxLength={200} autoFocus/>
            </div>
            {kind === 'homework' && (
              <div className="space-y-1.5">
                <Label htmlFor="quick-homework-due">{tr('Pour le')}</Label>
                <Input id="quick-homework-due" type="date" value={due} onChange={e => setDue(e.target.value)}/>
              </div>
            )}
            <Button type="submit" disabled={busy} className="w-full">{busy ? tr('Création…') : tr('Créer')}</Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
