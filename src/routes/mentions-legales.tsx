import { tr } from '@/lib/i18n';
import { createFileRoute } from '@tanstack/react-router';
import { LegalPage, LegalSection, listClass } from '@/components/maelio/legal-layout';
import { LEGAL_UPDATED, MISSING, PUBLISHER, SELLER, legalComplete, show } from '@/lib/legal';
import { canonical } from '@/lib/site';

export const Route = createFileRoute('/mentions-legales')({
  head: () => ({ meta: [{ title: tr('Mentions légales — Maelio') }, { name: 'description', content: tr('Éditeur, hébergement et informations légales de Maelio.') }], links: canonical('/mentions-legales') }),
  component: MentionsLegales,
});

function MentionsLegales() {
  return (
    <LegalPage title={tr('Mentions légales')} updated={LEGAL_UPDATED}>
      {!legalComplete() && (
        <p role="note" className="rounded-md border border-amber-500/50 bg-amber-500/10 p-3">
          {tr('Certaines informations ne sont pas encore renseignées (« ')}{tr(MISSING)}{tr(' »).')}
        </p>
      )}

      <LegalSection title={tr('Éditeur du site')}>
        <ul className={listClass}>
          <li>{tr('Nom ou raison sociale : ')}{tr(show(PUBLISHER.name))}</li>
          <li>{tr('Statut : ')}{tr(show(PUBLISHER.status))}</li>
          <li>{tr('Adresse : ')}{tr(show(PUBLISHER.address))}</li>
          <li>{tr('Contact : ')}{tr(show(PUBLISHER.email))}</li>
          <li>{tr('Téléphone : ')}{tr(show(PUBLISHER.phone))}</li>
          <li>{tr('Directeur de la publication : ')}{tr(show(PUBLISHER.name))}</li>
        </ul>
      </LegalSection>

      <LegalSection title={tr('Vendeur de l’abonnement Premium')}>
        <p>{tr('L’abonnement Maelio Premium est vendu et encaissé par :')}</p>
        <ul className={listClass}>
          <li>{tr('Nom : ')}{tr(show(SELLER.name))}</li>
          <li>{tr('Immatriculation : ')}{tr(show(SELLER.registration))}</li>
          <li>{tr('Adresse : ')}{tr(show(SELLER.address))}</li>
          <li>{tr('Contact : ')}{tr(show(SELLER.email))}</li>
          <li>{tr('Téléphone : ')}{tr(show(SELLER.phone))}</li>
          <li>{tr('TVA : ')}{tr(show(SELLER.vat))}</li>
        </ul>
      </LegalSection>

      <LegalSection title={tr('Hébergement et prestataires techniques')}>
        <ul className={listClass}>
          <li><strong>{tr('Site web et fonctions serveur')}</strong>{tr(' : Netlify, Inc., 101 2nd Street, San Francisco, CA 94105, États-Unis, téléphone : +1 415 691 1573 (netlify.com).')}</li>
          <li><strong>{tr('Comptes, base de données et fichiers')}</strong>{tr(' : Supabase (serveurs situés en France, région de Paris) (supabase.com).')}</li>
          <li><strong>{tr('Fonctions d’intelligence artificielle')}</strong>{tr(' (assistant, scanner, révisions) : Cloudflare, Inc., via le service Workers AI (cloudflare.com).')}</li>
          <li><strong>{tr('Connexion avec Google')}</strong>{tr(' (facultative) : Google.')}</li>
          <li><strong>{tr('Paiement de l’abonnement Premium')}</strong>{tr(' : Stripe Payments Europe, Ltd. (stripe.com). Les données de carte bancaire sont traitées par Stripe et ne sont jamais stockées par Maelio.')}</li>
        </ul>
        <p>{tr('Le détail des données traitées par ces prestataires figure dans la ')}<a className="text-primary underline" href="/confidentialite">{tr('politique de confidentialité')}</a>.</p>
      </LegalSection>

      <LegalSection title={tr('Propriété intellectuelle')}>
        <p>{tr('Le nom Maelio, le logo, l’interface, les textes et le code de l’application sont la propriété de l’éditeur, sauf mention contraire. Toute reproduction non autorisée est interdite.')}</p>
        <p>{tr('Les contenus que tu ajoutes (notes, mémos, fichiers, devoirs, questions posées à l’IA) restent les tiens.')}</p>
      </LegalSection>

      <LegalSection title={tr('Responsabilité')}>
        <p>{tr('Maelio est un outil d’aide à l’étude. Les réponses, résumés, quiz et cartes de révision générés par l’intelligence artificielle peuvent contenir des erreurs : vérifie-les avec ton cours. Les formules proposées sont données à titre indicatif, et les notations de ton cours font foi.')}</p>
        <p>{tr('L’éditeur s’efforce d’assurer la disponibilité du service mais ne peut garantir un fonctionnement sans interruption.')}</p>
      </LegalSection>

      <LegalSection title={tr('Données personnelles')}>
        <p>{tr('Le traitement de tes données personnelles et l’exercice de tes droits sont décrits dans la ')}<a className="text-primary underline" href="/confidentialite">{tr('politique de confidentialité')}</a>.</p>
      </LegalSection>

      <LegalSection title={tr('Signaler un contenu ou un problème')}>
        <p>{tr('Pour signaler un contenu illicite ou un problème, écris à : ')}{tr(show(PUBLISHER.email))}.</p>
      </LegalSection>

      <LegalSection title={tr('Droit applicable')}>
        <p>{tr('Le site est soumis au droit français. En cas de litige, les tribunaux français sont compétents, sous réserve des règles protégeant les consommateurs.')}</p>
      </LegalSection>
    </LegalPage>
  );
}
