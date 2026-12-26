import { LangButton } from '@/components/maelio/lang-button';
import { tr } from '@/lib/i18n';
import { useEffect } from 'react';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import { FolderOpen, NotebookPen, Sparkles, ListTodo } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Brand } from '@/components/maelio/visuals';
import { LegalLinks } from '@/components/maelio/legal-layout';
import { pageHead } from '@/lib/maelio';
import { canonical } from '@/lib/site';
import { CONSENT_AGE, MIN_AGE } from '@/lib/age';
import { DAILY_FREE_CREDITS, DAILY_PREMIUM_CREDITS } from '@/lib/credits';

export const Route = createFileRoute('/')({
  head: () => ({ ...pageHead(tr('Ton espace étudiant tout-en-un'), tr('Maelio réunit tes matières, notes, documents, devoirs et un assistant IA éducatif au même endroit.')), links: canonical('/') }),
  component: Landing,
});

const features = [
  { Icon: FolderOpen, title: 'Matières et dossiers', text: 'Range tes cours comme tu le souhaites.' },
  { Icon: NotebookPen, title: 'Notes et documents', text: 'Tout retrouver, au même endroit.' },
  { Icon: ListTodo, title: 'Devoirs', text: 'Garde un œil sur tes échéances.' },
  { Icon: Sparkles, title: 'IA éducative', text: 'Pour comprendre, pas pour tricher.' },
];

// Chaque réponse commence par l'information demandée : utile aux élèves pressés, et aux moteurs qui citent les pages.
const questions = [
  { q: 'C’est quoi, Maelio ?', a: 'Une application web pour les élèves et les étudiants, à partir du collège. Elle réunit les matières, les notes, les documents, les devoirs, des outils de révision et un assistant IA.' },
  { q: 'Combien ça coûte ?', a: `Maelio est gratuit, avec ${DAILY_FREE_CREDITS} crédits IA par jour pour l’assistant et ${DAILY_FREE_CREDITS} pour les révisions. L’offre Premium coûte 4,99 € par mois, passe chaque réserve à ${DAILY_PREMIUM_CREDITS} crédits et se résilie à tout moment.` },
  { q: 'À partir de quel âge ?', a: `${MIN_AGE} ans. Avant ${CONSENT_AGE} ans, un parent doit donner son accord par e-mail avant l’ouverture du compte.` },
  { q: 'À quoi sert l’assistant IA ?', a: 'À expliquer un cours, créer un quiz, des cartes ou un résumé à partir de tes notes, et transformer une photo de cours en texte. Il peut se tromper : vérifie avec ton cours ou ton professeur.' },
  { q: 'Qui peut voir mes cours ?', a: 'Toi seul, dans l’application. Il n’y a ni profil public, ni messagerie, ni publicité. Tu peux télécharger tes données ou supprimer ton compte quand tu veux.' },
];

function Landing() {
  const navigate = useNavigate();
  useEffect(() => { supabase.auth.getSession().then(({ data }) => { if (data.session) navigate({ to: '/accueil', replace: true }); }); }, [navigate]);
  return (
    <main className="mx-auto flex min-h-dvh max-w-4xl flex-col px-6 py-8">
      <header className="flex items-center justify-between gap-4">
        <Brand />
        <div className="flex items-center gap-1"><LangButton /><Button variant="ghost" asChild><Link to="/connexion">{tr('Se connecter')}</Link></Button></div>
      </header>
      <section className="flex flex-1 flex-col justify-center py-16">
        <h1 className="max-w-2xl text-4xl font-semibold leading-tight text-foreground sm:text-5xl">{tr('Ton espace étudiant, à ton rythme.')}</h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">{tr('Matières, notes, documents et devoirs réunis dans une seule application simple et confortable à lire.')}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button size="lg" asChild><Link to="/connexion" search={{ mode: 'inscription' }}>{tr('Créer un compte')}</Link></Button>
          <Button size="lg" variant="outline" asChild><Link to="/connexion">{tr('J’ai déjà un compte')}</Link></Button>
        </div>
        <ul className="mt-16 grid gap-4 sm:grid-cols-2">
          {features.map(({ Icon, title, text }) => (
            <li key={title} className="flex gap-3 rounded-lg border bg-card p-4">
              <Icon className="mt-0.5 shrink-0 text-primary" size={20} aria-hidden="true" />
              <div><h2 className="font-semibold text-foreground">{tr(title)}</h2><p className="text-sm text-muted-foreground">{tr(text)}</p></div>
            </li>
          ))}
        </ul>
      </section>
      <section className="border-t py-16" aria-labelledby="questions">
        <h2 id="questions" className="text-2xl font-semibold text-foreground">{tr('Questions fréquentes')}</h2>
        <dl className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {questions.map(({ q, a }) => (
            <div key={q}><dt className="font-semibold text-foreground">{tr(q)}</dt><dd className="mt-1 leading-relaxed text-muted-foreground">{tr(a)}</dd></div>
          ))}
        </dl>
      </section>
      <footer className="border-t pt-4"><LegalLinks /></footer>
    </main>
  );
}
