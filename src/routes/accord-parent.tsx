import { LangButton } from '@/components/maelio/lang-button';
import { tr } from '@/lib/i18n';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Brand } from '@/components/maelio/visuals';
import { LegalLinks } from '@/components/maelio/legal-layout';
import { acceptAsParent, deleteAsParent, readParentRequest } from '@/lib/access.functions';
import { CONSENT_AGE } from '@/lib/age';
import { humanError } from '@/lib/human-error';

export const Route = createFileRoute('/accord-parent')({
  head: () => ({
    meta: [
      { title: tr('Accord parental — Maelio') },
      { name: 'description', content: tr('Accepter ou refuser le compte Maelio de votre enfant, et gérer votre accord.') },
      { name: 'robots', content: 'noindex' },
      { name: 'referrer', content: 'no-referrer' },
    ],
  }),
  component: ParentPage,
});

/** La page s'adresse à un parent : on le vouvoie. */
const parentError = (e: unknown) => {
  const text = humanError(e, tr('Une erreur est survenue. Réessayez.'));
  return /^(Connexion internet|Vérifie ce)/.test(text) ? tr('La demande n’a pas pu être envoyée. Vérifiez votre connexion, puis réessayez.') : text;
};
type View = Awaited<ReturnType<typeof readParentRequest>>;

function Check({ id, checked, onChange, children }: { id: string; checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <input id={id} type="checkbox" className="mt-1 h-5 w-5 shrink-0" checked={checked} onChange={e => onChange(e.target.checked)} />
      <label htmlFor={id}>{children}</label>
    </div>
  );
}

function ParentPage() {
  const [token, setToken] = useState('');
  const [view, setView] = useState<View | null>(null);
  const [isParent, setIsParent] = useState(false);
  const [ai, setAi] = useState(false);
  const [premium, setPremium] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [done, setDone] = useState<null | 'saved' | 'deleted'>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function load(value: string) {
    setError(null);
    if (!/^[A-Za-z0-9_-]{43}$/.test(value)) { setView({ state: 'invalid' }); return; }
    try {
      const next = await readParentRequest({ data: { token: value } });
      setView(next);
      if ('ai' in next) { setAi(next.ai); setPremium(next.premium); }
    } catch (e) { setError(parentError(e)); }
  }
  useEffect(() => { const value = window.location.hash.slice(1); setToken(value); void load(value); }, []);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!isParent) { setError(tr('Cochez la case qui confirme que vous êtes titulaire de l’autorité parentale.')); return; }
    setBusy(true); setError(null); setDone(null);
    try { await acceptAsParent({ data: { token, isParent: true, ai, premium } }); await load(token); setDone('saved'); } catch (e2) { setError(parentError(e2)); } finally { setBusy(false); }
  }
  async function remove() {
    setBusy(true); setError(null);
    try { await deleteAsParent({ data: { token } }); setDone('deleted'); } catch (e) { setError(parentError(e)); } finally { setBusy(false); }
  }

  const alert = error && <p role="alert" className="rounded-md bg-destructive/10 p-3 text-destructive">{error}</p>;
  let content: ReactNode;
  if (done === 'deleted') content = <><h1 className="text-2xl font-semibold">{tr('Le compte est supprimé')}</h1><p>{tr('Le compte et ses données ont été effacés. Vous pouvez fermer cette page.')}</p></>;
  else if (!view) content = error ? <>{alert}<Button onClick={() => void load(token)}>{tr('Réessayer')}</Button></> : <p role="status">{tr('Chargement…')}</p>;
  else if (view.state === 'invalid') content = <><h1 className="text-2xl font-semibold">{tr('Ce lien n’est plus valable')}</h1><p>{tr('Il a expiré, a été remplacé par un lien plus récent, ou le compte a été supprimé. Votre enfant peut vous envoyer une nouvelle demande depuis Maelio.')}</p></>;
  else if (view.state === 'autonomous') content = <><h1 className="text-2xl font-semibold">{tr('Votre accord n’est plus nécessaire')}</h1><p>{tr('Votre enfant a ')}{CONSENT_AGE}{tr(' ans passés : il gère maintenant son compte lui-même.')}</p></>;
  else {
    const pending = view.state === 'pending';
    content = (
      <>
        <h1 className="text-2xl font-semibold">{pending ? tr('{0} vous demande votre accord', view.firstName) : tr('Votre accord pour le compte de {0}', view.firstName)}</h1>
        {done === 'saved' && <p role="status" className="rounded-md bg-muted p-3">{tr('Votre choix est enregistré. Gardez le lien reçu par e-mail pour le changer plus tard.')}</p>}
        <p>{tr('Maelio est un site pour organiser ses cours et réviser : matières, notes, devoirs, fichiers et cartes de révision. Il n’y a ni messagerie, ni profil public, ni publicité.')}</p>
        <section className="space-y-2">
          <h2 className="text-lg font-semibold">{tr('Données utilisées')}</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>{tr('le prénom, l’adresse e-mail, le mois et l’année de naissance de l’enfant')}</li>
            <li>{tr('ses cours, notes, devoirs et fichiers, visibles par lui seul')}</li>
            <li>{tr('votre adresse e-mail et la date de votre accord, pour en garder la preuve')}</li>
          </ul>
          <p>{tr('Ces données servent uniquement à faire fonctionner Maelio et ne sont pas vendues. Détails et droits : ')}<a className="text-primary underline" href="/confidentialite" target="_blank" rel="noopener noreferrer">{tr('politique de confidentialité')}</a>.</p>
        </section>
        <form className="space-y-4" onSubmit={save}>
          <fieldset className="space-y-3">
            <legend className="mb-2 text-lg font-semibold">{tr('Vos choix (facultatifs)')}</legend>
            <Check id="ai" checked={ai} onChange={setAi}><strong>{tr('Autoriser l’assistant IA.')}</strong>{tr(' Les questions, textes et photos envoyés à l’assistant sont traités par Cloudflare, une entreprise américaine. Les réponses peuvent contenir des erreurs. Sans cette autorisation, le reste de Maelio fonctionne.')}</Check>
            <Check id="premium" checked={premium} onChange={setPremium}><strong>{tr('Autoriser l’abonnement Premium payant')}</strong>{tr(' (4,99 € par mois, résiliable à tout moment). Rien n’est payé en cochant cette case.')}</Check>
          </fieldset>
          <div className="border-t pt-4">
            <Check id="is-parent" checked={isParent} onChange={setIsParent}>{tr('Je suis titulaire de l’autorité parentale et j’accepte que ')}{view.firstName === 'Votre enfant' ? tr('mon enfant') : view.firstName}{tr(' utilise Maelio, avec les ')}<a className="text-primary underline" href="/conditions" target="_blank" rel="noopener noreferrer">{tr('conditions d’utilisation')}</a>.</Check>
          </div>
          {alert}
          <Button type="submit" size="lg" disabled={busy}>{busy ? tr('Un instant…') : pending ? tr('J’accepte') : tr('Enregistrer mes choix')}</Button>
        </form>
        <section className="border-t pt-4">
          {confirmDelete ? (
            <div className="space-y-3">
              <p>{tr('Le compte de ')}{view.firstName === 'Votre enfant' ? tr('votre enfant') : view.firstName}{tr(' et toutes ses données seront effacés pour toujours. Un abonnement en cours sera arrêté.')}</p>
              <div className="flex flex-wrap gap-2"><Button variant="destructive" disabled={busy} onClick={() => void remove()}>{tr('Supprimer le compte')}</Button><Button variant="outline" disabled={busy} onClick={() => setConfirmDelete(false)}>{tr('Annuler')}</Button></div>
            </div>
          ) : <Button variant="outline" onClick={() => setConfirmDelete(true)}>{pending ? tr('Je refuse') : tr('Retirer mon accord')}</Button>}
        </section>
      </>
    );
  }
  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <div className="mb-8 flex items-center justify-between gap-4"><Brand /><LangButton /></div>
      <div className="space-y-5 leading-relaxed">{content}</div>
      <LegalLinks className="mt-12 border-t pt-4" />
    </main>
  );
}
