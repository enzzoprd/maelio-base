import { tr } from '@/lib/i18n';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createFileRoute, Link, useBlocker } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ArrowLeft, Bold, CalendarCheck, ChevronDown, ChevronUp, Copy, Eye, FileText, Highlighter, Italic, List, ListOrdered, NotebookPen, Palette, Pencil, Plus, Table, Trash2, Upload } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { PageSkeleton } from '@/components/maelio/visuals';
import { CourseContent } from '@/components/maelio/course-render';
import { FileViewer } from '@/components/maelio/file-viewer';
import { QuickAdd } from '@/components/maelio/quick-add';
import { pageHead } from '@/lib/maelio';
import { COLORS } from '@/lib/course-format';
import { SUBJECT_COLORS, SUBJECT_COLOR_HEX, reorder } from '@/lib/subject-colors';
import { SubjectIcon } from '@/components/maelio/subject-icon';
import { COURSE_COLUMNS, MAX_CONTENT, MAX_TITLE, coursePagesQuery, type CoursePage } from '@/lib/course-pages';
import { createCourseAutosave } from '@/lib/course-autosave';
import type { SaveState } from '@/lib/note-autosave';
import { formatDate, formatFileSize, homeworkQuery, notesQuery, subjectFilesQuery, subjectsQuery, dueLabel, type SubjectFile } from '@/lib/workspace';
import { memosQuery } from '@/lib/memos';
import { ACCEPTED_FILES, fileError, withFileType } from '@/lib/upload-rules';
import { storageFileName } from '@/lib/storage-name';

export const Route = createFileRoute('/_authenticated/matieres/$subjectId')({
  head: () => pageHead(tr('Matière'), tr('Ton cours, tes fichiers, tes notes et tes devoirs au même endroit.')),
  component: SubjectDetailPage,
  pendingComponent: PageSkeleton,
});

const STATE_LABEL: Record<SaveState, string> = { saved: 'Enregistré', saving: 'Enregistrement…', pending: 'Modifications en attente…', error: 'Non enregistré' };
const COLOR_DOT: Record<string, string> = { rouge: 'bg-red-500', bleu: 'bg-blue-500', vert: 'bg-green-600', orange: 'bg-orange-500', violet: 'bg-purple-500' };

function SubjectDetailPage() {
  const { user } = Route.useRouteContext();
  const { subjectId } = Route.useParams();
  const queryClient = useQueryClient();
  const { data: subjects = [] } = useQuery(subjectsQuery(user.id));
  const { data: files = [] } = useQuery(subjectFilesQuery(user.id, subjectId));
  const { data: pages = [] } = useQuery(coursePagesQuery(user.id, subjectId));
  const { data: notes = [] } = useQuery(notesQuery(user.id));
  const { data: memos = [] } = useQuery(memosQuery(user.id));
  const { data: homework = [] } = useQuery(homeworkQuery(user.id));
  const subject = subjects.find(s => s.id === subjectId);

  const subjectNotes = useMemo(() => notes.filter(n => n.subject_id === subjectId).slice(0, 5), [notes, subjectId]);
  const subjectMemos = useMemo(() => memos.filter(m => m.subject_id === subjectId).slice(0, 5), [memos, subjectId]);
  const subjectHomework = useMemo(() => homework.filter(h => h.subject_id === subjectId && !h.done).slice(0, 5), [homework, subjectId]);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [saveState, setSaveState] = useState<SaveState>('saved');
  const [viewing, setViewing] = useState<SubjectFile | null>(null);
  const [deletingPage, setDeletingPage] = useState<CoursePage | null>(null);
  const [deletingFile, setDeletingFile] = useState<SubjectFile | null>(null);
  const [busy, setBusy] = useState(false);
  const autosave = useRef<ReturnType<typeof createCourseAutosave> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);

  const selected = pages.find(p => p.id === selectedId) ?? null;
  const pagesKey = ['course-pages', user.id, subjectId];

  useBlocker({
    shouldBlockFn: async () => {
      try { await autosave.current?.flush(); return false; }
      catch { toast.error(tr('Le chapitre n’est pas enregistré. Réessaie avant de quitter la page.')); return true; }
    },
    enableBeforeUnload: saveState !== 'saved',
  });
  useEffect(() => () => { autosave.current?.dispose(); }, []);

  // Ouvre le premier chapitre quand la liste arrive.
  useEffect(() => {
    if (!selectedId && pages.length > 0) openPage(pages[0] as CoursePage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pages.length]);

  async function openPage(page: CoursePage, edit = false) {
    try { await autosave.current?.flush(); } catch { toast.error(tr('Le chapitre en cours n’est pas enregistré. Réessaie.')); return; }
    autosave.current?.dispose();
    setSelectedId(page.id);
    setTitle(page.title);
    setContent(page.content);
    setSaveState('saved');
    setEditing(edit);
    autosave.current = createCourseAutosave({ title: page.title, content: page.content }, async payload => {
      const { data, error } = await supabase.from('course_pages').update(payload).eq('id', page.id).eq('user_id', user.id).select(COURSE_COLUMNS).single();
      if (error) throw error;
      queryClient.setQueryData<CoursePage[]>(pagesKey, old => (old ?? []).map(p => (p.id === data.id ? data : p)));
    }, setSaveState);
  }

  function change(nextTitle: string, nextContent: string) {
    setTitle(nextTitle);
    setContent(nextContent);
    autosave.current?.update({ title: nextTitle, content: nextContent });
  }

  async function addPage() {
    try { await autosave.current?.flush(); } catch { toast.error(tr('Le chapitre en cours n’est pas enregistré. Réessaie.')); return; }
    setBusy(true);
    const { data, error } = await supabase.from('course_pages')
      .insert({ user_id: user.id, subject_id: subjectId, title: tr('Chapitre {0}', pages.length + 1), content: '', position: nextPosition() })
      .select(COURSE_COLUMNS).single();
    setBusy(false);
    if (error) { toast.error(tr('Impossible de créer le chapitre. Réessaie.')); return; }
    queryClient.setQueryData<CoursePage[]>(pagesKey, old => [...(old ?? []), data]);
    await openPage(data, true);
  }

  function nextPosition() {
    return pages.reduce((max, p) => Math.max(max, p.position), 0) + 1;
  }

  async function movePage(page: CoursePage, direction: -1 | 1) {
    const changes = reorder(pages, page.id, direction);
    if (changes.length === 0) return;
    setBusy(true);
    const results = await Promise.all(changes.map(c => supabase.from('course_pages').update({ position: c.position }).eq('id', c.id).eq('user_id', user.id)));
    setBusy(false);
    if (results.some(r => r.error)) { toast.error(tr('Impossible de déplacer le chapitre. Réessaie.')); queryClient.invalidateQueries({ queryKey: pagesKey }); return; }
    const byId = new Map(changes.map(c => [c.id, c.position]));
    queryClient.setQueryData<CoursePage[]>(pagesKey, old => (old ?? []).map(p => (byId.has(p.id) ? { ...p, position: byId.get(p.id) as number } : p)).sort((a, b) => a.position - b.position || a.created_at.localeCompare(b.created_at)));
  }

  async function duplicatePage(page: CoursePage) {
    try { await autosave.current?.flush(); } catch { toast.error(tr('Le chapitre en cours n’est pas enregistré. Réessaie.')); return; }
    const current = page.id === selectedId ? { title, content } : { title: page.title, content: page.content };
    setBusy(true);
    const { data, error } = await supabase.from('course_pages')
      .insert({ user_id: user.id, subject_id: subjectId, title: `${current.title} (copie)`.slice(0, MAX_TITLE), content: current.content, position: nextPosition() })
      .select(COURSE_COLUMNS).single();
    setBusy(false);
    if (error) { toast.error(tr('Impossible de dupliquer le chapitre. Réessaie.')); return; }
    queryClient.setQueryData<CoursePage[]>(pagesKey, old => [...(old ?? []), data]);
    toast.success(tr('Chapitre dupliqué.'));
    await openPage(data);
  }

  async function setColor(color: string | null) {
    const { error } = await supabase.from('subjects').update({ color }).eq('id', subjectId).eq('user_id', user.id);
    if (error) { toast.error(tr('Impossible de changer la couleur. Réessaie.')); return; }
    queryClient.invalidateQueries({ queryKey: ['subjects', user.id] });
  }

  async function removePage() {
    if (!deletingPage) return;
    setBusy(true);
    const { error } = await supabase.from('course_pages').delete().eq('id', deletingPage.id).eq('user_id', user.id);
    setBusy(false);
    if (error) { toast.error(tr('Impossible de supprimer le chapitre. Réessaie.')); return; }
    const removed = deletingPage;
    setDeletingPage(null);
    const rest = pages.filter(p => p.id !== removed.id);
    queryClient.setQueryData<CoursePage[]>(pagesKey, rest);
    if (removed.id === selectedId) {
      autosave.current?.dispose();
      autosave.current = null;
      setSelectedId(null);
      setEditing(false);
      setSaveState('saved');
      if (rest[0]) void openPage(rest[0]);
    }
    toast.success(tr('Chapitre supprimé.'));
  }

  /** Insère du texte à la position du curseur (ou entoure la sélection). */
  function insert(before: string, after = '', placeholder = '') {
    const area = areaRef.current;
    if (!area) return;
    const start = area.selectionStart;
    const end = area.selectionEnd;
    const chosen = content.slice(start, end) || placeholder;
    const next = content.slice(0, start) + before + chosen + after + content.slice(end);
    change(title, next.slice(0, MAX_CONTENT));
    requestAnimationFrame(() => {
      area.focus();
      area.setSelectionRange(start + before.length, start + before.length + chosen.length);
    });
  }

  function insertLinePrefix(prefix: string) {
    const area = areaRef.current;
    if (!area) return;
    const start = area.selectionStart;
    const lineStart = content.lastIndexOf('\n', start - 1) + 1;
    change(title, (content.slice(0, lineStart) + prefix + content.slice(lineStart)).slice(0, MAX_CONTENT));
    requestAnimationFrame(() => { area.focus(); area.setSelectionRange(start + prefix.length, start + prefix.length); });
  }

  function insertTable() {
    insert('\n\n| Colonne 1 | Colonne 2 | Colonne 3 |\n|---|---|---|\n| ', ' |  |  |\n|  |  |  |\n\n', 'texte');
  }

  async function upload(list: FileList | null) {
    const file = list?.[0];
    if (!file) return;
    const problem = await fileError(file);
    if (problem) { toast.error(problem); if (inputRef.current) inputRef.current.value = ''; return; }
    setBusy(true);
    const path = `${user.id}/${subjectId}/${crypto.randomUUID()}-${storageFileName(file.name)}`;
    const { error: upError } = await supabase.storage.from('documents').upload(path, withFileType(file));
    if (upError) { setBusy(false); toast.error(tr('Impossible d’envoyer le fichier. Réessaie.')); return; }
    const { error } = await supabase.from('subject_files').insert({
      user_id: user.id, subject_id: subjectId, file_name: file.name,
      storage_path: path, size_bytes: file.size, mime_type: file.type || '',
    });
    setBusy(false);
    if (inputRef.current) inputRef.current.value = '';
    if (error) { toast.error(tr('Le fichier est envoyé mais n’apparaît pas. Réessaie.')); return; }
    toast.success(tr('Fichier ajouté.'));
    queryClient.invalidateQueries({ queryKey: ['subject-files', user.id, subjectId] });
  }

  async function removeFile() {
    if (!deletingFile) return;
    setBusy(true);
    await supabase.storage.from('documents').remove([deletingFile.storage_path]);
    const { error } = await supabase.from('subject_files').delete().eq('id', deletingFile.id);
    setBusy(false);
    if (error) { toast.error(tr('Impossible de supprimer le fichier. Réessaie.')); return; }
    toast.success(tr('Fichier supprimé.'));
    setDeletingFile(null);
    queryClient.invalidateQueries({ queryKey: ['subject-files', user.id, subjectId] });
  }

  return (
    <div className="page">
      <div className="page-intro">
        <div>
          <div className="eyebrow">{tr('MON ESPACE MAELIO')}</div>
          <div className="flex items-center gap-3">
            {subject && <SubjectIcon name={subject.name} icon={subject.icon} color={subject.color}/>}
            <h1>{subject?.name ?? tr('Matière')}</h1>
          </div>
          <p className="intro-sub">{tr('Ton cours, tes fichiers, tes notes et tes devoirs au même endroit.')}</p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5" role="group" aria-label={tr('Couleur de la matière')}>
            {SUBJECT_COLORS.map(c => (
              <button key={c} type="button" onClick={() => void setColor(subject?.color === c ? null : c)} aria-label={tr('Couleur {0}', tr(c))} aria-pressed={subject?.color === c} title={subject?.color === c ? tr('Retirer la couleur') : tr('Couleur {0}', tr(c))}
                className={`h-5 w-5 rounded-full border-2 ${subject?.color === c ? 'border-foreground' : 'border-transparent'}`} style={{ backgroundColor: SUBJECT_COLOR_HEX[c] }}/>
            ))}
          </div>
        </div>
        <Button variant="outline" asChild><Link to="/matieres"><ArrowLeft/>{tr('Toutes les matières')}</Link></Button>
      </div>

      <section aria-labelledby="cours-title" className="mb-8">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 id="cours-title" className="text-xl font-semibold">{tr('Mon cours')}</h2>
          <Button onClick={addPage} disabled={busy}><Plus/>{tr('Nouveau chapitre')}</Button>
        </div>

        {pages.length === 0 ? (
          <div className="empty-subjects">
            <div>
              <NotebookPen className="mx-auto text-muted-foreground" size={40} aria-hidden/>
              <h3 className="empty-title">{tr('Aucun chapitre pour l’instant')}</h3>
              <p className="empty-copy">{tr('Écris ton cours chapitre par chapitre : titres, listes, tableaux, texte surligné ou coloré.')}</p>
              <Button onClick={addPage} disabled={busy}><Plus/>{tr('Écrire mon premier chapitre')}</Button>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-[220px_1fr]">
            <nav aria-label={tr('Chapitres')} className="flex gap-2 overflow-x-auto md:flex-col">
              {pages.map(p => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => void openPage(p)}
                  aria-current={p.id === selectedId ? 'true' : undefined}
                  className={`shrink-0 rounded-lg border px-3 py-2 text-left text-sm ${p.id === selectedId ? 'border-primary bg-accent font-medium' : 'bg-card hover:bg-accent'}`}
                >
                  <span className="line-clamp-2">{p.id === selectedId ? (title.trim() || p.title) : p.title}</span>
                </button>
              ))}
            </nav>

            {selected && (
              <article className="min-w-0 rounded-lg border bg-card p-4">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  {editing ? (
                    <Input
                      value={title}
                      maxLength={MAX_TITLE}
                      onChange={e => change(e.target.value, content)}
                      aria-label={tr('Titre du chapitre')}
                      className="min-w-0 flex-1 text-lg font-semibold"
                    />
                  ) : (
                    <h3 className="min-w-0 flex-1 truncate text-lg font-semibold">{title || selected.title}</h3>
                  )}
                  <span className={`text-sm ${saveState === 'error' ? 'text-destructive' : 'text-muted-foreground'}`} role="status">{tr(STATE_LABEL[saveState])}</span>
                  <Button variant={editing ? 'default' : 'outline'} onClick={() => setEditing(e => !e)}>
                    {editing ? <><Eye/>{tr('Lire')}</> : <><Pencil/>{tr('Modifier')}</>}
                  </Button>
                  <Button variant="ghost" size="icon" disabled={busy || pages[0]?.id === selected.id} onClick={() => void movePage(selected, -1)} aria-label={tr('Monter le chapitre')} title={tr('Monter le chapitre')}><ChevronUp size={16}/></Button>
                  <Button variant="ghost" size="icon" disabled={busy || pages[pages.length - 1]?.id === selected.id} onClick={() => void movePage(selected, 1)} aria-label={tr('Descendre le chapitre')} title={tr('Descendre le chapitre')}><ChevronDown size={16}/></Button>
                  <Button variant="ghost" size="icon" disabled={busy} onClick={() => void duplicatePage(selected)} aria-label={tr('Dupliquer le chapitre')} title={tr('Dupliquer le chapitre')}><Copy size={16}/></Button>
                  <Button variant="ghost" size="icon" onClick={() => setDeletingPage(selected)} aria-label={tr('Supprimer le chapitre')} title={tr('Supprimer le chapitre')}><Trash2 size={16}/></Button>
                </div>

                {editing ? (
                  <>
                    <div className="mb-2 flex flex-wrap items-center gap-1" role="toolbar" aria-label={tr('Mise en forme')}>
                      <Button type="button" variant="outline" size="sm" onClick={() => insertLinePrefix('# ')} title={tr('Titre')}>{tr('T1')}</Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => insertLinePrefix('## ')} title="Sous-titre">{tr('T2')}</Button>
                      <Button type="button" variant="outline" size="icon" onClick={() => insert('**', '**', 'gras')} aria-label={tr('Gras')} title={tr('Gras')}><Bold size={16}/></Button>
                      <Button type="button" variant="outline" size="icon" onClick={() => insert('*', '*', 'italique')} aria-label={tr('Italique')} title={tr('Italique')}><Italic size={16}/></Button>
                      <Button type="button" variant="outline" size="icon" onClick={() => insert('==', '==', 'important')} aria-label={tr('Surligner')} title={tr('Surligner')}><Highlighter size={16}/></Button>
                      <span className="mx-1 flex items-center gap-1" aria-label={tr('Couleurs')}>
                        <Palette size={16} className="text-muted-foreground" aria-hidden/>
                        {COLORS.map(c => (
                          <button key={c} type="button" onClick={() => insert(`{${c}:`, '}', 'texte')} aria-label={tr('Texte {0}', tr(c))} title={tr('Texte {0}', tr(c))} className={`h-5 w-5 rounded-full border ${COLOR_DOT[c]}`}/>
                        ))}
                      </span>
                      <Button type="button" variant="outline" size="icon" onClick={() => insertLinePrefix('- ')} aria-label={tr('Liste à puces')} title={tr('Liste à puces')}><List size={16}/></Button>
                      <Button type="button" variant="outline" size="icon" onClick={() => insertLinePrefix('1. ')} aria-label={tr('Liste numérotée')} title={tr('Liste numérotée')}><ListOrdered size={16}/></Button>
                      <Button type="button" variant="outline" size="icon" onClick={insertTable} aria-label={tr('Tableau')} title={tr('Tableau')}><Table size={16}/></Button>
                      {files.length > 0 && (
                        <select
                          aria-label={tr('Insérer un fichier dans le chapitre')}
                          className="h-8 rounded-md border bg-background px-2 text-sm"
                          value=""
                          onChange={e => { if (e.target.value) insert(`\n\n[[fichier:${e.target.value}]]\n\n`); }}
                        >
                          <option value="">{tr('Insérer un fichier…')}</option>
                          {files.map(f => <option key={f.id} value={f.id}>{f.file_name}</option>)}
                        </select>
                      )}
                    </div>
                    <textarea
                      ref={areaRef}
                      value={content}
                      maxLength={MAX_CONTENT}
                      onChange={e => change(title, e.target.value)}
                      aria-label={tr('Contenu du chapitre')}
                      placeholder={tr('Écris ton cours ici…\n\n# Titre\n**gras**, ==surligné==, {rouge:en rouge}\n- une liste')}
                      className="min-h-[360px] w-full resize-y rounded-lg border bg-background p-3 font-mono text-sm leading-relaxed"
                    />
                    <p className="mt-1 text-xs text-muted-foreground">{tr('Clique sur « Lire » pour voir le résultat mis en forme. Tout est enregistré automatiquement.')}</p>
                  </>
                ) : (
                  <CourseContent source={content} files={files} onOpenFile={setViewing}/>
                )}
              </article>
            )}
          </div>
        )}
      </section>

      <section aria-labelledby="fichiers-title" className="mb-8">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 id="fichiers-title" className="text-xl font-semibold">{tr('Mes fichiers')}</h2>
          <Button onClick={() => inputRef.current?.click()} disabled={busy}><Upload/>{busy ? tr('Envoi en cours…') : tr('Ajouter un fichier')}</Button>
        </div>
        <input ref={inputRef} type="file" accept={ACCEPTED_FILES} className="sr-only" aria-label={tr('Choisir un fichier à ajouter')} onChange={e => upload(e.target.files)}/>
        {files.length === 0 ? (
          <p className="rounded-lg border border-dashed p-4 text-muted-foreground">{tr('Ajoute tes PDF, tes images ou tes exercices : clique ensuite sur un fichier pour le lire ici.')}</p>
        ) : (
          <ul className="space-y-2" aria-label={tr('Fichiers de la matière')}>
            {files.map(f => (
              <li key={f.id} className="flex items-center gap-3 rounded-lg border bg-card p-3">
                <button type="button" onClick={() => setViewing(f)} className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-label={tr('Lire {0}', f.file_name)}>
                  <FileText className="shrink-0 text-muted-foreground" size={20} aria-hidden/>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{f.file_name}</span>
                    <span className="block text-sm text-muted-foreground">{formatFileSize(f.size_bytes)}</span>
                  </span>
                </button>
                <Button variant="ghost" size="icon" onClick={() => setDeletingFile(f)} aria-label={tr('Supprimer {0}', f.file_name)} title={tr('Supprimer')}><Trash2 size={16}/></Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        <LinkedCard add={<QuickAdd kind="note" userId={user.id} subjectId={subjectId}/>} title={tr('Notes')} to="/notes" icon={<NotebookPen size={18} aria-hidden/>} empty={tr('Aucune note pour cette matière.')} cta={tr('Voir / créer une note')}
          items={subjectNotes.map(n => ({ id: n.id, label: n.title || tr('Note sans titre'), hint: formatDate(n.updated_at) }))}/>
        <LinkedCard add={<QuickAdd kind="memo" userId={user.id} subjectId={subjectId}/>} title={tr('Mémos')} to="/memos" icon={<FileText size={18} aria-hidden/>} empty={tr('Aucun mémo pour cette matière.')} cta={tr('Voir / créer un mémo')}
          items={subjectMemos.map(m => ({ id: m.id, label: m.title || tr('Mémo sans titre'), hint: m.chapter }))}/>
        <LinkedCard add={<QuickAdd kind="homework" userId={user.id} subjectId={subjectId}/>} title={tr('Devoirs à faire')} to="/devoirs" icon={<CalendarCheck size={18} aria-hidden/>} empty={tr('Aucun devoir en cours.')} cta={tr('Voir / ajouter un devoir')}
          items={subjectHomework.map(h => ({ id: h.id, label: h.title, hint: dueLabel(h.due_date) }))}/>
      </div>

      <FileViewer file={viewing} onClose={() => setViewing(null)}/>

      <AlertDialog open={Boolean(deletingPage)} onOpenChange={o => { if (!o) setDeletingPage(null); }}>
        <AlertDialogContent>
          <AlertDialogTitle>{tr('Supprimer « ')}{deletingPage?.title}{tr(' » ?')}</AlertDialogTitle>
          <AlertDialogDescription>{tr('Le chapitre sera définitivement supprimé. Tes fichiers ne sont pas touchés.')}</AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>{tr('Annuler')}</AlertDialogCancel>
            <AlertDialogAction disabled={busy} onClick={e => { e.preventDefault(); void removePage(); }} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">{tr('Supprimer')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={Boolean(deletingFile)} onOpenChange={o => { if (!o) setDeletingFile(null); }}>
        <AlertDialogContent>
          <AlertDialogTitle>{tr('Supprimer « ')}{deletingFile?.file_name}{tr(' » ?')}</AlertDialogTitle>
          <AlertDialogDescription>{tr('Le fichier sera définitivement supprimé.')}</AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>{tr('Annuler')}</AlertDialogCancel>
            <AlertDialogAction disabled={busy} onClick={e => { e.preventDefault(); void removeFile(); }} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">{tr('Supprimer')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function LinkedCard({ title, to, icon, items, empty, cta, add }: {
  add: React.ReactNode;
  title: string;
  to: '/notes' | '/memos' | '/devoirs';
  icon: React.ReactNode;
  items: { id: string; label: string; hint: string }[];
  empty: string;
  cta: string;
}) {
  return (
    <section className="rounded-lg border bg-card p-4" aria-label={title}>
      <h2 className="mb-2 flex items-center gap-2 font-semibold">{icon}{title}</h2>
      {items.length === 0 ? (
        <p className="mb-3 text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="mb-3 space-y-1.5">
          {items.map(it => (
            <li key={it.id} className="text-sm">
              <span className="block truncate font-medium">{it.label}</span>
              {it.hint && <span className="block truncate text-muted-foreground">{it.hint}</span>}
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap gap-2">{add}<Button variant="outline" size="sm" asChild><Link to={to}>{cta}</Link></Button></div>
    </section>
  );
}
