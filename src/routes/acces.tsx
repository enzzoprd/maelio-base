import { LangButton } from '@/components/maelio/lang-button';
import { dateLocale, tr } from '@/lib/i18n';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { BirthMonth } from '@/components/maelio/birth-month';
import { LegalLinks } from '@/components/maelio/legal-layout';
import { Brand, PageSkeleton } from '@/components/maelio/visuals';
import { accessQuery, isActive } from '@/lib/access';
import { askMyParentAgain, declareMyAge } from '@/lib/access.functions';
import { deleteMyAccount } from '@/lib/account.functions';
import { ageGroup, CONSENT_AGE, isBirthMonth, MIN_AGE } from '@/lib/age';
import { pageHead } from '@/lib/maelio';
import { safeRedirect } from '@/lib/profile';
import { humanError } from '@/lib/human-error';

export const Route = createFileRoute('/acces')({
  ssr: false,
  validateSearch: (s: Record<string, unknown>): { redirect?: string | undefined } => ({ redirect: typeof s['redirect'] === 'string' ? s['redirect'] : undefined }),
  head: () => {
    const base = pageHead(tr('Activer ton compte'), tr('Une dernière étape avant d’utiliser Maelio.'));
    return { meta: [...base.meta, { name: 'robots', content: 'noindex' }] };
  },
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: '/connexion' });
    return { user: data.user };
  },
  component: AccessPage,
  pendingComponent: PageSkeleton,
});


function AccessPage() {
  const { user } = Route.useRouteContext();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const target = safeRedirect(search.redirect);
  const { data: access, isLoading, isError } = useQuery({ ...accessQuery(user.id), staleTime: 0, refetchInterval: q => (q.state.data?.status === 'pending' ? 20_000 : false) });
  const declared = user.user_metadata?.['birth_month'];
  const known = typeof declared === 'string' && isBirthMonth(declared) ? declared : '';
  const [birth, setBirth] = useState(known);
  const [parentEmail, setParentEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const started = useRef(false);

  const refresh = () => queryClient.invalidateQueries({ queryKey: ['access', user.id] });
  async function run(action: () => Promise<unknown>, done?: string) {
    setBusy(true); setError(null); setNotice(null);
    try { await action(); if (done) setNotice(done); } catch (e) { setError(humanError(e)); } finally { await refresh(); setBusy(false); }
  }

  useEffect(() => { if (access && isActive(access)) navigate({ href: target, replace: true }); }, [access, navigate, target]);

  // L'âge a déjà été donné à l'inscription et aucun accord n'est nécessaire : rien à redemander.
  useEffect(() => {
    if (access !== null || !known || started.current || ageGroup(known) !== 'autonomous') return;
    started.current = true;
    void run(() => declareMyAge({ data: { birthMonth: known, parentEmail: null } }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [access, known]);

  const valid = isBirthMonth(birth);
  const needsParent = valid && ageGroup(birth) === 'needs_parent';

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!valid) { setError(tr('Choisis ton mois et ton année de naissance.')); return; }
    void run(() => declareMyAge({ data: { birthMonth: birth, parentEmail: needsParent ? parentEmail : null } }));
  }

  async function removeAccount() {
    setBusy(true); setError(null);
    try { await deleteMyAccount(); await supabase.auth.signOut(); navigate({ to: '/', replace: true }); }
    catch (e) { setError(humanError(e)); setBusy(false); }
  }

  const deleteBlock = confirmDelete ? (
    <div className="space-y-2 rounded-md border border-destructive/40 p-3">
      <p className="text-sm">{tr('Ton compte et toutes ses données seront effacés pour toujours.')}</p>
      <div className="flex flex-wrap gap-2">
        <Button variant="destructive" disabled={busy} onClick={() => void removeAccount()}>{tr('Supprimer pour toujours')}</Button>
        <Button variant="outline" disabled={busy} onClick={() => setConfirmDelete(false)}>{tr('Annuler')}</Button>
      </div>
    </div>
  ) : <Button variant="link" className="h-auto p-0 text-destructive" onClick={() => setConfirmDelete(true)}>{tr('Supprimer mon compte')}</Button>;

  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center gap-1"><Brand /><LangButton /></div>
        <div className="space-y-4 rounded-lg border bg-card p-6 shadow-sm">
          {isLoading ? <p role="status">{tr('Chargement…')}</p> : isError ? (
            <><h1 className="text-xl font-semibold">{tr('Impossible de vérifier ton compte')}</h1><Button onClick={() => void refresh()}>{tr('Réessayer')}</Button></>
          ) : access?.status === 'too_young' ? (
            <>
              <h1 className="text-xl font-semibold">{tr('Maelio est réservé aux ')}{MIN_AGE}{tr(' ans et plus')}</h1>
              <p className="text-sm text-muted-foreground">{tr('Tu pourras créer un compte quand tu auras ')}{MIN_AGE}{tr(' ans. Un compte sans contenu est effacé au bout de 7 jours. Si tu t’es trompé de date, demande à un parent d’écrire à l’adresse des mentions légales.')}</p>
              {deleteBlock}
            </>
          ) : access?.status === 'pending' ? (
            <>
              <h1 className="text-xl font-semibold">{tr('En attente de l’accord de ton parent')}</h1>
              <p className="text-sm text-muted-foreground">{tr('Une demande a été envoyée à ')}<strong className="break-all text-foreground">{access.parent_email}</strong>{tr('. Dès que ton parent accepte, cette page s’ouvre toute seule. Pense à lui dire de regarder dans ses courriers indésirables.')}</p>
              {access.token_expires_at && <p className="text-sm text-muted-foreground">{tr('Sans réponse avant le ')}{new Date(access.token_expires_at).toLocaleDateString(dateLocale(), { day: 'numeric', month: 'long' })}{tr(', la demande est effacée.')}</p>}
              <form className="space-y-2" onSubmit={e => { e.preventDefault(); void run(() => askMyParentAgain({ data: { parentEmail: parentEmail || access.parent_email || '' } }), tr('Demande envoyée.')); }}>
                <Label htmlFor="parent-email">{tr('Renvoyer, ou corriger l’adresse')}</Label>
                <Input id="parent-email" type="email" value={parentEmail} placeholder={access.parent_email ?? ''} onChange={e => setParentEmail(e.target.value)} maxLength={254} />
                <Button type="submit" variant="outline" className="w-full" disabled={busy || access.emails_sent >= 3}>{access.emails_sent >= 3 ? tr('Nombre maximum de demandes atteint') : tr('Renvoyer la demande')}</Button>
              </form>
              {deleteBlock}
            </>
          ) : access === null ? (
            <>
              <h1 className="text-xl font-semibold">{tr('Quel âge as-tu ?')}</h1>
              <p className="text-sm text-muted-foreground">{tr('Avant ')}{CONSENT_AGE}{tr(' ans, la loi demande l’accord d’un parent. Seuls le mois et l’année sont enregistrés, et tu ne pourras pas les changer ensuite.')}</p>
              <form className="space-y-4" onSubmit={submit}>
                <BirthMonth value={birth} onChange={setBirth} />
                {needsParent && (
                  <div className="space-y-1.5">
                    <Label htmlFor="parent-email">{tr('Adresse e-mail d’un parent')}</Label>
                    <Input id="parent-email" type="email" required maxLength={254} value={parentEmail} onChange={e => setParentEmail(e.target.value)} aria-describedby="parent-hint" />
                    <p id="parent-hint" className="text-xs text-muted-foreground">{tr('Nous lui écrivons seulement pour lui demander son accord.')}</p>
                  </div>
                )}
                <Button type="submit" className="w-full" disabled={busy}>{busy ? tr('Un instant…') : needsParent ? tr('Demander l’accord de mon parent') : tr('Continuer')}</Button>
              </form>
            </>
          ) : <p role="status">{tr('Ouverture de ton espace…')}</p>}
          {notice && <p role="status" className="rounded-md bg-muted p-3 text-sm">{notice}</p>}
          {error && <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
          <Button variant="ghost" className="w-full" onClick={() => void supabase.auth.signOut().then(() => { queryClient.clear(); navigate({ to: '/', replace: true }); })}>{tr('Se déconnecter')}</Button>
        </div>
        <LegalLinks className="mt-6 justify-center" />
      </div>
    </main>
  );
}
