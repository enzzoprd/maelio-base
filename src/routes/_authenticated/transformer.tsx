import { tr } from '@/lib/i18n';
import { useEffect, useRef, useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Paperclip, Sparkles, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { PageSkeleton } from '@/components/maelio/visuals';
import { pageHead } from '@/lib/maelio';
import { formatDate, notesQuery } from '@/lib/workspace';
import { memosQuery } from '@/lib/memos';
import { conversationsQuery } from '@/lib/ia-history';
import { DAILY_FREE_CREDITS } from '@/lib/credits';
import { creditsQuery } from '@/lib/credits-query';
import { creditLimitQuery } from '@/lib/plan';
import { prepareAttachment, type Attachment } from '@/lib/attachment';
import { transformContent } from '@/lib/transform.functions';
import { KIND_LABEL, asCards, asQuiz, asSummary, creationsQuery, deleteCreation, type Creation, type CreationKind, type Flashcard, type QuizQuestion } from '@/lib/creations';
import { humanError } from '@/lib/human-error';

export const Route = createFileRoute('/_authenticated/transformer')({
  head: () => pageHead(tr('Révisions'), tr('Transforme un cours en résumé, quiz ou cartes de révision.')),
  component: TransformerPage,
  pendingComponent: PageSkeleton,
});

const KINDS: { value: CreationKind; hint: string }[] = [
  { value: 'summary', hint: 'Les idées clés en quelques lignes' },
  { value: 'quiz', hint: 'Des questions à choix multiples corrigées' },
  { value: 'flashcards', hint: 'Question d’un côté, réponse de l’autre' },
];

function parseSource(value: string): { kind: 'note' | 'memo'; id: string } | null {
  const [kind, id] = value.split(':');
  return id && (kind === 'note' || kind === 'memo') ? { kind, id } : null;
}

function TransformerPage() {
  const { user } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const { data: credits } = useQuery(creditsQuery(user.id, 'transform'));
  const { data: creditMax = DAILY_FREE_CREDITS } = useQuery(creditLimitQuery(user.id));
  const { data: notes = [] } = useQuery(notesQuery(user.id));
  const { data: memos = [] } = useQuery(memosQuery(user.id));
  const { data: creations = [] } = useQuery(creationsQuery(user.id));
  const { data: conversations = [] } = useQuery(conversationsQuery(user.id));
  const fileInput = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const [kind, setKind] = useState<CreationKind>('summary');
  const [count, setCount] = useState(10);
  const [mode, setMode] = useState<'doc' | 'conversation' | 'file'>('doc');
  const [conversationId, setConversationId] = useState('');
  const [source, setSource] = useState('');
  const [attachment, setAttachment] = useState<Attachment | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [current, setCurrent] = useState<Creation | null>(null);
  const [deleting, setDeleting] = useState<Creation | null>(null);
  const [removing, setRemoving] = useState(false);

  useEffect(() => { if (current) resultRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, [current?.id]);

  const noCredits = credits !== undefined && credits <= 0;
  const hasSource = mode === 'doc' ? Boolean(parseSource(source)) : mode === 'conversation' ? Boolean(conversationId) : attachment !== null;
  const hasDocs = notes.length > 0 || memos.length > 0;

  async function pickFile(file: File | undefined) {
    if (!file) return;
    setPreparing(true);
    setError(null);
    try { setAttachment(await prepareAttachment(file)); }
    catch (e) { setAttachment(null); setError(humanError(e, tr('Impossible de joindre ce fichier.'))); }
    finally { setPreparing(false); }
  }

  async function generate() {
    if (!hasSource || busy || preparing || noCredits) return;
    setBusy(true);
    setError(null);
    try {
      const result = await transformContent({
        data: {
          kind,
          count,
          source: mode === 'doc' ? parseSource(source) : mode === 'conversation' ? { kind: 'conversation' as const, id: conversationId } : null,
          attachment: mode === 'file' ? attachment : null,
        },
      });
      queryClient.setQueryData(['ai-credits', user.id, 'transform'], result.remaining);
      setCurrent({ id: result.id ?? `local-${result.createdAt}`, kind: result.kind, title: result.title, content: result.content, created_at: result.createdAt });
      if (result.id) void queryClient.invalidateQueries({ queryKey: ['ai-creations', user.id] });
      else toast.error(tr('Le résultat n’a pas pu être enregistré dans ta liste : garde cette page ouverte.'));
    } catch (e) {
      setError(humanError(e, tr('La génération a échoué. Réessaie.')));
      void queryClient.invalidateQueries({ queryKey: ['ai-credits', user.id] });
    } finally {
      setBusy(false);
    }
  }

  async function removeCreation() {
    const target = deleting;
    if (!target) return;
    setRemoving(true);
    try {
      await deleteCreation(user.id, target.id);
      toast.success(tr('Supprimé.'));
      if (current?.id === target.id) setCurrent(null);
      void queryClient.invalidateQueries({ queryKey: ['ai-creations', user.id] });
      setDeleting(null);
    } catch {
      toast.error(tr('Impossible de supprimer. Réessaie.'));
    } finally {
      setRemoving(false);
    }
  }

  return (
    <div className="page">
      <div className="page-intro">
        <div>
          <div className="eyebrow">{tr('MON ESPACE MAELIO')}</div>
          <h1>{tr('Révisions')}</h1>
          <p className="intro-sub">{tr('Transforme un cours en résumé, quiz ou cartes de révision.')}</p>
        </div>
        <p className="text-sm text-muted-foreground" role="status">
          {credits === undefined ? tr('Crédits Révisions du jour…') : tr('Crédits Révisions du jour : {0} / {1}', credits, creditMax)}
        </p>
      </div>

      <div className="space-y-5">
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">{tr('Je veux obtenir')}</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {KINDS.map(k => (
              <label key={k.value} className={`flex cursor-pointer flex-col gap-0.5 rounded-md border px-3 py-2 text-sm ${kind === k.value ? 'border-primary bg-primary/5' : ''}`}>
                <span className="flex items-center gap-2 font-medium">
                  <input type="radio" name="kind" value={k.value} checked={kind === k.value} onChange={() => setKind(k.value)}/>
                  {tr(KIND_LABEL[k.value])}
                </span>
                <span className="pl-6 text-xs text-muted-foreground">{tr(k.hint)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {kind !== 'summary' && (
          <div className="space-y-1.5">
            <Label htmlFor="tr-count">{kind === 'quiz' ? tr('Nombre de questions') : tr('Nombre de cartes')}</Label>
            <select id="tr-count" value={count} onChange={e => setCount(Number(e.target.value))} className="h-11 w-40 rounded-md border bg-background px-3 text-sm">
              {[5, 10, 15, 20].map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
        )}

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">{tr('À partir de')}</legend>
          <div className="flex flex-wrap gap-2" role="group" aria-label={tr('Type de source')}>
            <Button type="button" variant={mode === 'doc' ? 'secondary' : 'outline'} aria-pressed={mode === 'doc'} onClick={() => setMode('doc')}>{tr('Une note ou un mémo')}</Button>
            <Button type="button" variant={mode === 'conversation' ? 'secondary' : 'outline'} aria-pressed={mode === 'conversation'} onClick={() => setMode('conversation')}>{tr('Une conversation avec l’IA')}</Button>
            <Button type="button" variant={mode === 'file' ? 'secondary' : 'outline'} aria-pressed={mode === 'file'} onClick={() => setMode('file')}>{tr('Un fichier (image ou PDF)')}</Button>
          </div>

          {mode === 'doc' ? (
            hasDocs ? (
              <div className="space-y-1.5">
                <Label htmlFor="tr-source" className="sr-only">{tr('Note ou mémo')}</Label>
                <select id="tr-source" value={source} onChange={e => setSource(e.target.value)} className="h-11 w-full max-w-md rounded-md border bg-background px-3 text-sm">
                  <option value="">{tr('Choisis un document…')}</option>
                  {notes.length > 0 && (
                    <optgroup label={tr('Mes notes')}>{notes.map(n => <option key={n.id} value={`note:${n.id}`}>{n.title || tr('Sans titre')}</option>)}</optgroup>
                  )}
                  {memos.length > 0 && (
                    <optgroup label={tr('Mes mémos')}>{memos.map(m => <option key={m.id} value={`memo:${m.id}`}>{m.title || tr('Sans titre')}</option>)}</optgroup>
                  )}
                </select>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">{tr('Tu n’as pas encore de note ni de mémo. Crées-en un, ou choisis « Un fichier ».')}</p>
            )
          ) : mode === 'conversation' ? (
            conversations.length > 0 ? (
              <div className="space-y-1.5">
                <Label htmlFor="tr-conversation" className="sr-only">{tr('Conversation avec l’IA')}</Label>
                <select id="tr-conversation" value={conversationId} onChange={e => setConversationId(e.target.value)} className="h-11 w-full max-w-md rounded-md border bg-background px-3 text-sm">
                  <option value="">{tr('Choisis une conversation…')}</option>
                  {conversations.map(c => <option key={c.id} value={c.id}>{c.title || tr('Sans titre')}</option>)}
                </select>
                <p className="text-xs text-muted-foreground">{tr('L’IA s’appuiera sur ce que l’assistant a expliqué dans cette conversation.')}</p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">{tr('Tu n’as pas encore de conversation avec l’IA. Pose une question sur la page IA, elle apparaîtra ici.')}</p>
            )
          ) : (
            <div className="space-y-2">
              <input ref={fileInput} type="file" accept="image/*,application/pdf,.pdf" className="sr-only" aria-label={tr('Choisir une image ou un PDF')} onChange={e => { void pickFile(e.target.files?.[0]); e.target.value = ''; }}/>
              <div className="flex flex-wrap items-center gap-2">
                <Button type="button" variant="outline" onClick={() => fileInput.current?.click()} disabled={busy || preparing}><Paperclip/>{attachment ? tr('Changer de fichier') : tr('Choisir un fichier')}</Button>
                {(attachment || preparing) && (
                  <span className="flex min-w-0 items-center gap-1 text-sm" role="status">
                    <span className="truncate">{preparing ? tr('Préparation du fichier…') : attachment?.name}</span>
                    {attachment && <Button type="button" variant="ghost" size="icon" aria-label={tr('Retirer le fichier')} title={tr('Retirer')} onClick={() => setAttachment(null)} disabled={busy}><X size={16}/></Button>}
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground">{tr('Image ou PDF de 3 Mo maximum, envoyé à Cloudflare puis non conservé par Maelio.')}</p>
            </div>
          )}
        </fieldset>

        {error && <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
        {noCredits && <p className="text-sm text-muted-foreground" role="status">{tr('Tu as utilisé tous tes crédits du jour. Ils reviennent demain.')}</p>}

        <Button type="button" onClick={() => void generate()} disabled={!hasSource || busy || preparing || noCredits}>
          <Sparkles/>{busy ? tr('Génération en cours…') : tr('Générer (1 crédit)')}
        </Button>
        <p className="text-xs text-muted-foreground">{tr('L’IA peut se tromper : vérifie avec ton cours. Les résultats sont enregistrés dans ton compte et supprimés avec lui.')}</p>

        {current && (
          <section ref={resultRef} className="space-y-3 rounded-lg border bg-card p-4" aria-label={tr('Résultat')}>
            <div className="flex items-start gap-2">
              <h2 className="min-w-0 flex-1 text-lg font-semibold">{current.title}</h2>
              <Button type="button" variant="ghost" size="icon" aria-label={tr('Fermer le résultat')} title={tr('Fermer')} onClick={() => setCurrent(null)}><X size={16}/></Button>
            </div>
            <CreationView key={current.id} creation={current}/>
          </section>
        )}

        <section aria-label={tr('Mes créations')} className="space-y-2">
          <h2 className="text-lg font-semibold">{tr('Mes créations')}</h2>
          {creations.length === 0 ? (
            <p className="text-sm text-muted-foreground">{tr('Tes résumés, quiz et cartes de révision apparaîtront ici.')}</p>
          ) : (
            <ul className="space-y-1">
              {creations.map(c => (
                <li key={c.id} className="flex items-center gap-1 rounded-md border px-2 py-1">
                  <Button type="button" variant="ghost" className="h-auto min-w-0 flex-1 justify-start overflow-hidden px-2 py-2 text-left" onClick={() => setCurrent(c)}>
                    <span className="truncate">{c.title}</span>
                    <span className="ml-2 shrink-0 text-xs text-muted-foreground">{formatDate(c.created_at)}</span>
                  </Button>
                  <Button type="button" variant="ghost" size="icon" aria-label={tr('Supprimer « {0} »', c.title)} title={tr('Supprimer')} onClick={() => setDeleting(c)}><Trash2 size={16}/></Button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <AlertDialog open={Boolean(deleting)} onOpenChange={o => { if (!o && !removing) setDeleting(null); }}>
        <AlertDialogContent>
          <AlertDialogTitle>{tr('Supprimer ce résultat ?')}</AlertDialogTitle>
          <AlertDialogDescription>{tr('« ')}{deleting?.title}{tr(' » sera supprimé définitivement.')}</AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={removing}>{tr('Annuler')}</AlertDialogCancel>
            <AlertDialogAction disabled={removing} onClick={e => { e.preventDefault(); void removeCreation(); }} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">{tr('Supprimer')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function CreationView({ creation }: { creation: Creation }) {
  if (creation.kind === 'summary') {
    const text = asSummary(creation.content);
    return text ? <p className="whitespace-pre-wrap text-sm leading-relaxed">{text}</p> : <p className="text-sm text-muted-foreground">{tr('Ce résumé est vide.')}</p>;
  }
  if (creation.kind === 'quiz') {
    const questions = asQuiz(creation.content);
    return questions.length ? <QuizView questions={questions}/> : <p className="text-sm text-muted-foreground">{tr('Ce quiz est vide.')}</p>;
  }
  const cards = asCards(creation.content);
  return cards.length ? <CardsView cards={cards}/> : <p className="text-sm text-muted-foreground">{tr('Cet ensemble de cartes est vide.')}</p>;
}

function QuizView({ questions }: { questions: QuizQuestion[] }) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);
  const score = questions.reduce((n, q, i) => n + (answers[i] === q.answer_index ? 1 : 0), 0);
  const answered = Object.keys(answers).length;

  return (
    <div className="space-y-4">
      {questions.map((q, i) => (
        <fieldset key={i} className="space-y-2 rounded-md border p-3">
          <legend className="px-1 text-sm font-medium">{i + 1}. {q.question}</legend>
          {q.options.map((option, j) => {
            const picked = answers[i] === j;
            const isRight = checked && j === q.answer_index;
            const isWrong = checked && picked && j !== q.answer_index;
            return (
              <label key={j} className={`flex cursor-pointer items-start gap-2 rounded-md border px-3 py-2 text-sm ${isRight ? 'border-green-600 bg-green-600/10' : isWrong ? 'border-destructive bg-destructive/10' : picked ? 'border-primary' : ''}`}>
                <input type="radio" name={`q${i}`} checked={picked} disabled={checked} onChange={() => setAnswers(a => ({ ...a, [i]: j }))} className="mt-1"/>
                <span>{option}{isRight ? tr(' ✓ (bonne réponse)') : ''}{isWrong ? tr(' ✗ (ta réponse)') : ''}</span>
              </label>
            );
          })}
          {checked && q.explanation && <p className="text-sm text-muted-foreground">{q.explanation}</p>}
        </fieldset>
      ))}
      {checked ? (
        <div className="flex flex-wrap items-center gap-3" role="status">
          <p className="font-medium">{tr('Score : ')}{score} / {questions.length}</p>
          <Button type="button" variant="outline" onClick={() => { setAnswers({}); setChecked(false); }}>{tr('Recommencer')}</Button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" onClick={() => setChecked(true)} disabled={answered < questions.length}>{tr('Corriger')}</Button>
          <p className="text-xs text-muted-foreground">{answered} / {questions.length}{tr(' réponses')}</p>
        </div>
      )}
    </div>
  );
}

function CardsView({ cards }: { cards: Flashcard[] }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const card = cards[index];
  if (!card) return null;
  const go = (delta: number) => { setIndex(i => Math.min(Math.max(i + delta, 0), cards.length - 1)); setFlipped(false); };

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground" role="status">{tr('Carte ')}{index + 1} / {cards.length}</p>
      <button
        type="button"
        onClick={() => setFlipped(f => !f)}
        aria-label={flipped ? tr('Réponse affichée. Appuie pour revoir la question.') : tr('Question affichée. Appuie pour voir la réponse.')}
        className="flex min-h-40 w-full flex-col items-center justify-center gap-2 rounded-lg border bg-background p-6 text-center"
      >
        <span className="text-xs uppercase tracking-wide text-muted-foreground">{flipped ? tr('Réponse') : tr('Question')}</span>
        <span className="whitespace-pre-wrap text-base font-medium">{flipped ? card.back : card.front}</span>
      </button>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={() => go(-1)} disabled={index === 0}>{tr('Précédente')}</Button>
        <Button type="button" variant="secondary" onClick={() => setFlipped(f => !f)}>{flipped ? tr('Voir la question') : tr('Voir la réponse')}</Button>
        <Button type="button" variant="outline" onClick={() => go(1)} disabled={index === cards.length - 1}>{tr('Suivante')}</Button>
      </div>
    </div>
  );
}
