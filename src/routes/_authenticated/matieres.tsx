import { tr } from '@/lib/i18n';
import { useState, type FormEvent } from 'react';
import { createFileRoute, Link, Outlet, useChildMatches } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { FolderPlus, Pencil, Trash2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { FolderArt, PageSkeleton } from '@/components/maelio/visuals';
import { pageHead } from '@/lib/maelio';
import { subjectsQuery, type Subject } from '@/lib/workspace';
import { subjectColorHex } from '@/lib/subject-colors';
import { SubjectIcon, IconPicker } from '@/components/maelio/subject-icon';

export const Route = createFileRoute('/_authenticated/matieres')({ head: () => pageHead(tr('Matières'), tr('Tous vos cours, chacun à sa place.')), component: SubjectsPage, pendingComponent: PageSkeleton });

function SubjectsPage() {
  const { user } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const childMatches = useChildMatches();
  const { data: subjects = [] } = useQuery(subjectsQuery(user.id));
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Subject | null>(null);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Subject | null>(null);
  const [busy, setBusy] = useState(false);

  // Quand une matière est ouverte (/matieres/<id>), on affiche sa page à la place de la liste.
  if (childMatches.length > 0) return <Outlet />;

  function openCreate() { setEditing(null); setName(''); setIcon(null); setDialogOpen(true); }
  function openEdit(s: Subject) { setEditing(s); setName(s.name); setIcon(s.icon ?? null); setDialogOpen(true); }
  function refresh() { queryClient.invalidateQueries({ queryKey: ['subjects', user.id] }); }

  async function save(e: FormEvent) {
    e.preventDefault();
    const value = name.trim();
    if (!value) { toast.error(tr('Donne un nom à ta matière.')); return; }
    setBusy(true);
    const { error } = editing
      ? await supabase.from('subjects').update({ name: value, icon }).eq('id', editing.id)
      : await supabase.from('subjects').insert({ user_id: user.id, name: value, icon });
    setBusy(false);
    if (error) { toast.error(tr('Impossible d’enregistrer la matière. Réessaie.')); return; }
    toast.success(editing ? tr('Matière renommée.') : tr('Matière ajoutée.'));
    setDialogOpen(false);
    refresh();
  }

  async function remove() {
    if (!deleting) return;
    setBusy(true);
    const { error } = await supabase.from('subjects').delete().eq('id', deleting.id);
    setBusy(false);
    if (error) { toast.error(tr('Impossible de supprimer la matière. Réessaie.')); return; }
    toast.success(tr('Matière supprimée.'));
    setDeleting(null);
    refresh();
  }

  return (
    <div className="page">
      <div className="page-intro">
        <div><div className="eyebrow">{tr('MON ESPACE MAELIO')}</div><h1>{tr('Matières')}</h1><p className="intro-sub">{tr('Tous vos cours, chacun à sa place.')}</p></div>
        <Button onClick={openCreate}><FolderPlus/>{tr('Ajouter une matière')}</Button>
      </div>

      {subjects.length === 0 ? (
        <div className="empty-subjects"><div><FolderArt/><h2 className="empty-title">{tr('Aucune matière pour l’instant')}</h2><p className="empty-copy">{tr('Votre prochain chapitre commence ici.')}</p><Button onClick={openCreate}><FolderPlus/>{tr('Ajouter une matière')}</Button></div></div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-label={tr('Mes matières')}>
          {subjects.map(s => (
            <li key={s.id} className="flex items-center gap-3 rounded-lg border bg-card p-4" style={subjectColorHex(s.color) ? { borderLeft: `6px solid ${subjectColorHex(s.color)}` } : undefined}>
              <Link to="/matieres/$subjectId" params={{ subjectId: s.id }} className="flex min-w-0 flex-1 items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring" aria-label={tr('Ouvrir {0}', s.name)}>
                <SubjectIcon name={s.name} icon={s.icon} color={s.color}/>
                <span className="truncate font-medium">{s.name}</span>
              </Link>
              <Button variant="ghost" size="icon" onClick={() => openEdit(s)} aria-label={tr('Renommer {0}', s.name)} title={tr('Renommer')}><Pencil size={16}/></Button>
              <Button variant="ghost" size="icon" onClick={() => setDeleting(s)} aria-label={tr('Supprimer {0}', s.name)} title={tr('Supprimer')}><Trash2 size={16}/></Button>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogTitle>{editing ? tr('Renommer la matière') : tr('Nouvelle matière')}</DialogTitle>
          <DialogDescription>{editing ? tr('Modifie le nom de ta matière.') : tr('Par exemple : Mathématiques, Histoire, Anglais…')}</DialogDescription>
          <form onSubmit={save} className="space-y-3">
            <div className="space-y-1.5"><Label htmlFor="subject-name">{tr('Nom de la matière')}</Label><Input id="subject-name" value={name} onChange={e => setName(e.target.value)} maxLength={80} autoFocus/></div>
            <IconPicker name={name} value={icon} onChange={setIcon}/>
            <Button type="submit" disabled={busy} className="w-full">{editing ? tr('Enregistrer') : tr('Ajouter')}</Button>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(deleting)} onOpenChange={o => { if (!o) setDeleting(null); }}>
        <AlertDialogContent>
          <AlertDialogTitle>{tr('Supprimer « ')}{deleting?.name}{tr(' » ?')}</AlertDialogTitle>
          <AlertDialogDescription>{tr('La matière sera supprimée. Tes notes associées seront conservées.')}</AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>{tr('Annuler')}</AlertDialogCancel>
            <AlertDialogAction disabled={busy} onClick={e => { e.preventDefault(); remove(); }} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">{tr('Supprimer')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
