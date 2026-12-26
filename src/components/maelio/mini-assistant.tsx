import { tr } from '@/lib/i18n';
import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { DAILY_FREE_CREDITS } from '@/lib/credits';
import { creditsQuery } from '@/lib/credits-query';
import { creditLimitQuery } from '@/lib/plan';
import { askAssistant } from '@/lib/ia.functions';
import { humanError } from '@/lib/human-error';

type Message = { role: 'user' | 'assistant'; content: string };

/** Petit assistant intégré (panneau latéral et page Formules & outils). Mêmes crédits et même historique que la page IA. */
export function MiniAssistant({ userId, prefill, compact = false }: { userId: string; prefill: { id: number; text: string } | null; compact?: boolean }) {
  const queryClient = useQueryClient();
  const { data: credits } = useQuery(creditsQuery(userId, 'ai'));
  const { data: creditMax = DAILY_FREE_CREDITS } = useQuery(creditLimitQuery(userId));
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const noCredits = credits !== undefined && credits <= 0;

  useEffect(() => { bottom.current?.scrollIntoView({ block: 'end' }); }, [messages.length, busy]);

  useEffect(() => {
    if (!prefill) return;
    setInput(prefill.text);
    setError(null);
    field.current?.focus();
  }, [prefill?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  async function send() {
    const question = input.trim();
    if (!question || busy || noCredits) return;
    setMessages(m => [...m, { role: 'user', content: question }]);
    setInput('');
    setError(null);
    setBusy(true);
    try {
      const result = await askAssistant({ data: { conversationId, message: question, source: null, attachment: null } });
      setMessages(m => [...m, { role: 'assistant', content: result.reply }]);
      if (result.conversationId) setConversationId(result.conversationId);
      queryClient.setQueryData(['ai-credits', userId, 'ai'], result.remaining);
      if (result.saved) void queryClient.invalidateQueries({ queryKey: ['ai-conversations', userId] });
    } catch (e) {
      setMessages(m => m.slice(0, -1));
      setInput(question);
      setError(humanError(e, tr('L’assistant n’a pas pu répondre. Réessaie.')));
      void queryClient.invalidateQueries({ queryKey: ['ai-credits', userId] });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label={tr('Assistance IA')} className="space-y-2 p-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">{tr('Assistance IA')}</h3>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground" role="status">{credits === undefined ? tr('…') : tr('{0} / {1} crédits', credits, creditMax)}</span>
          {messages.length > 0 && (
            <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => { setMessages([]); setConversationId(null); setError(null); }}>{tr('Nouvelle')}</Button>
          )}
        </div>
      </div>

      {(messages.length > 0 || busy) && (
        <div className={`${compact ? 'max-h-44' : 'max-h-80'} space-y-2 overflow-y-auto rounded-md border bg-card p-2`} role="log" aria-live="polite" aria-label={tr('Conversation')}>
          {messages.map((m, i) => (
            <div key={i} className={m.role === 'user' ? 'ml-auto max-w-[90%] whitespace-pre-wrap rounded-lg bg-primary px-3 py-1.5 text-sm text-primary-foreground' : 'mr-auto max-w-[90%] whitespace-pre-wrap rounded-lg border bg-background px-3 py-1.5 text-sm'}>
              <span className="sr-only">{m.role === 'user' ? tr('Toi : ') : tr('Assistant : ')}</span>{m.content}
            </div>
          ))}
          {busy && <p className="text-sm text-muted-foreground" role="status">{tr('L’assistant réfléchit…')}</p>}
          <div ref={bottom}/>
        </div>
      )}

      {error && <p role="alert" className="rounded-md bg-destructive/10 p-2 text-sm text-destructive">{error}</p>}
      {noCredits && <p className="text-xs text-muted-foreground" role="status">{tr('Tu as utilisé tous tes crédits du jour. Ils reviennent demain.')}</p>}

      <form className="flex items-end gap-2" onSubmit={e => { e.preventDefault(); void send(); }}>
        <div className="flex-1">
          <Label htmlFor="mini-ia-input" className="sr-only">{tr('Ta question')}</Label>
          <Textarea
            id="mini-ia-input"
            ref={field}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void send(); } }}
            rows={2}
            maxLength={4000}
            placeholder={tr('Une question sur une formule ou un exercice ?')}
            disabled={busy}
          />
        </div>
        <Button type="submit" size="icon" disabled={busy || noCredits || !input.trim()} aria-label={tr('Envoyer (1 crédit)')} title={tr('Envoyer (1 crédit)')}><Send/></Button>
      </form>
    </section>
  );
}
