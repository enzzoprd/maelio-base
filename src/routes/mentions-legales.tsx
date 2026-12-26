import { createFileRoute } from '@tanstack/react-router';
import { LegalPage, LegalSection, listClass } from '@/components/maelio/legal-layout';
import { LEGAL_UPDATED, MISSING, PUBLISHER, SELLER, legalComplete, show } from '@/lib/legal';
import { canonical } from '@/lib/site';

export const Route = createFileRoute('/mentions-legales')({
  head: () => ({ meta: [{ title: 'Mentions légales — Maelio' }, { name: 'description', content: 'Éditeur, hébergement et informations légales de Maelio.' }], links: canonical('/mentions-legales') }),
  component: MentionsLegales,
});

function MentionsLegales() {
  return (
    <LegalPage title="Mentions légales" updated={LEGAL_UPDATED}>
      {!legalComplete() && (
        <p role="note" className="rounded-md border border-amber-500/50 bg-amber-500/10 p-3">
          Certaines informations ne sont pas encore renseignées (« {MISSING} »).
        </p>
      )}

      <LegalSection title="Éditeur du site">
        <ul className={listClass}>
          <li>Nom ou raison sociale : {show(PUBLISHER.name)}</li>
          <li>Statut : {show(PUBLISHER.status)}</li>
          <li>Adresse : {show(PUBLISHER.address)}</li>
          <li>Contact : {show(PUBLISHER.email)}</li>
          <li>Téléphone : {show(PUBLISHER.phone)}</li>
          <li>Directeur de la publication : {show(PUBLISHER.name)}</li>
        </ul>
      </LegalSection>

      <LegalSection title="Vendeur de l’abonnement Premium">
        <p>L’abonnement Maelio Premium est vendu et encaissé par :</p>
        <ul className={listClass}>
          <li>Nom : {show(SELLER.name)}</li>
          <li>Immatriculation : {show(SELLER.registration)}</li>
          <li>Adresse : {show(SELLER.address)}</li>
          <li>Contact : {show(SELLER.email)}</li>
          <li>Téléphone : {show(SELLER.phone)}</li>
          <li>TVA : {show(SELLER.vat)}</li>
        </ul>
      </LegalSection>

      <LegalSection title="Hébergement et prestataires techniques">
        <ul className={listClass}>
          <li><strong>Site web et fonctions serveur</strong> : Netlify, Inc., 101 2nd Street, San Francisco, CA 94105, États-Unis, téléphone : +1 415 691 1573 (netlify.com).</li>
          <li><strong>Comptes, base de données et fichiers</strong> : Supabase (serveurs situés en France, région de Paris) (supabase.com).</li>
          <li><strong>Fonctions d’intelligence artificielle</strong> (assistant, scanner, révisions) : Cloudflare, Inc., via le service Workers AI (cloudflare.com).</li>
          <li><strong>Connexion avec Google</strong> (facultative) : Google.</li>
          <li><strong>Paiement de l’abonnement Premium</strong> : Stripe Payments Europe, Ltd. (stripe.com). Les données de carte bancaire sont traitées par Stripe et ne sont jamais stockées par Maelio.</li>
        </ul>
        <p>Le détail des données traitées par ces prestataires figure dans la <a className="text-primary underline" href="/confidentialite">politique de confidentialité</a>.</p>
      </LegalSection>

      <LegalSection title="Propriété intellectuelle">
        <p>Le nom Maelio, le logo, l’interface, les textes et le code de l’application sont la propriété de l’éditeur, sauf mention contraire. Toute reproduction non autorisée est interdite.</p>
        <p>Les contenus que tu ajoutes (notes, mémos, fichiers, devoirs, questions posées à l’IA) restent les tiens.</p>
      </LegalSection>

      <LegalSection title="Responsabilité">
        <p>Maelio est un outil d’aide à l’étude. Les réponses, résumés, quiz et cartes de révision générés par l’intelligence artificielle peuvent contenir des erreurs : vérifie-les avec ton cours. Les formules proposées sont données à titre indicatif, et les notations de ton cours font foi.</p>
        <p>L’éditeur s’efforce d’assurer la disponibilité du service mais ne peut garantir un fonctionnement sans interruption.</p>
      </LegalSection>

      <LegalSection title="Données personnelles">
        <p>Le traitement de tes données personnelles et l’exercice de tes droits sont décrits dans la <a className="text-primary underline" href="/confidentialite">politique de confidentialité</a>.</p>
      </LegalSection>

      <LegalSection title="Signaler un contenu ou un problème">
        <p>Pour signaler un contenu illicite ou un problème, écris à : {show(PUBLISHER.email)}.</p>
      </LegalSection>

      <LegalSection title="Droit applicable">
        <p>Le site est soumis au droit français. En cas de litige, les tribunaux français sont compétents, sous réserve des règles protégeant les consommateurs.</p>
      </LegalSection>
    </LegalPage>
  );
}
