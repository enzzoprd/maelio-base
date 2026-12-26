import { tr } from '@/lib/i18n';
import { createFileRoute } from '@tanstack/react-router';
import { LegalPage, LegalSection, listClass } from '@/components/maelio/legal-layout';
import { LEGAL_UPDATED, PUBLISHER, SELLER, show } from '@/lib/legal';
import { canonical } from '@/lib/site';

export const Route = createFileRoute('/conditions')({
  head: () => ({ meta: [{ title: tr('Conditions d’utilisation — Maelio') }, { name: 'description', content: tr('Les règles d’utilisation de Maelio.') }], links: canonical('/conditions') }),
  component: Conditions,
});

function Conditions() {
  return (
    <LegalPage title={tr('Conditions d’utilisation')} updated={LEGAL_UPDATED}>
      <LegalSection title="1. Objet">
        <p>{tr('Maelio est un espace d’étude en ligne : organisation des cours (matières, notes, mémos, fichiers, devoirs) et outils d’aide à la révision (scanner, assistant IA, résumés, quiz, cartes de révision, formules et calculatrice). Ces conditions précisent les règles d’utilisation du service. En créant un compte, tu les acceptes.')}</p>
      </LegalSection>

      <LegalSection title="2. Compte">
        <ul className={listClass}>
          <li>{tr('Tu dois avoir au moins 11 ans. Avant 15 ans, ton compte n’est activé qu’après l’accord d’un parent, demandé par e-mail. Ton parent peut retirer son accord à tout moment, ce qui supprime le compte.')}</li>
          <li>{tr('Les informations que tu fournis doivent être exactes. Tu es responsable de la confidentialité de ton mot de passe.')}</li>
          <li>{tr('Tu peux supprimer ton compte à tout moment depuis Paramètres : tes données sont alors supprimées.')}</li>
        </ul>
      </LegalSection>

      <LegalSection title={tr('3. Utilisation du service')}>
        <p>{tr('Tu t’engages à utiliser Maelio de façon loyale. Il est interdit notamment de :')}</p>
        <ul className={listClass}>
          <li>{tr('tenter d’accéder aux données d’autres utilisateurs, de contourner la sécurité ou les limites de crédits ;')}</li>
          <li>{tr('envoyer des contenus illicites, haineux, violents, ou portant atteinte aux droits d’autrui (par exemple des documents protégés que tu n’as pas le droit de partager) ;')}</li>
          <li>{tr('utiliser le service de manière automatisée ou excessive, ou pour perturber son fonctionnement ;')}</li>
          <li>{tr('utiliser l’IA pour tricher à un examen ou produire des contenus dangereux.')}</li>
        </ul>
        <p>{tr('L’éditeur peut suspendre un compte qui ne respecte pas ces règles.')}</p>
      </LegalSection>

      <LegalSection title={tr('4. Tes contenus')}>
        <p>{tr('Tes notes, mémos, fichiers et questions restent les tiens. Tu autorises Maelio à les stocker et à les traiter uniquement pour te fournir le service, y compris en les transmettant à Cloudflare pour générer les réponses de l’IA, comme expliqué dans la ')}<a className="text-primary underline" href="/confidentialite">{tr('politique de confidentialité')}</a>.</p>
      </LegalSection>

      <LegalSection title={tr('5. Intelligence artificielle et crédits')}>
        <ul className={listClass}>
          <li>{tr('Les résultats de l’IA (réponses, résumés, quiz, cartes) peuvent être inexacts ou incomplets. Vérifie-les avec ton cours : ils ne remplacent ni un enseignant, ni un professionnel.')}</li>
          <li>{tr('L’usage de l’IA est limité par des crédits quotidiens, qui se renouvellent chaque jour. Ces limites peuvent évoluer.')}</li>
        </ul>
      </LegalSection>

      <LegalSection title="6. Abonnement Premium">
        <ul className={listClass}>
          <li><strong>{tr('Vendeur')}</strong>{tr(' : l’abonnement est vendu par ')}{tr(show(SELLER.name))}, {tr(show(SELLER.address))}{tr('. Immatriculation : ')}{tr(show(SELLER.registration))}{tr('. Contact : ')}{tr(show(SELLER.email))}, {tr(show(SELLER.phone))}.</li>
          <li><strong>{tr('Offre')}</strong>{tr(' : Maelio Premium est un abonnement mensuel à 4,99 € par mois (TVA : ')}{tr(show(SELLER.vat))}{tr('). Il porte à 10 le nombre de crédits quotidiens pour l’assistant et le scanner, et à 10 pour les Révisions. L’offre gratuite reste disponible.')}</li>
          <li><strong>{tr('Paiement')}</strong>{tr(' : le paiement est réalisé sur la page sécurisée de Stripe. L’abonnement se renouvelle chaque mois jusqu’à sa résiliation. Maelio ne voit ni ne stocke ta carte bancaire.')}</li>
          <li><strong>{tr('Résiliation')}</strong>{tr(' : tu peux résilier à tout moment depuis Paramètres, en quelques clics. Tu gardes Premium jusqu’à la fin de la période déjà payée, puis tu repasses à l’offre gratuite. Tu peux annuler la résiliation avant cette date.')}</li>
          <li><strong>{tr('Droit de rétractation')}</strong>{tr(' : tu disposes de 14 jours à compter de la souscription pour te rétracter. Comme tu demandes l’accès immédiat au service, si tu te rétractes pendant ce délai, tu ne paies que la part du service déjà utilisée. Pour te rétracter, écris à ')}{tr(show(SELLER.email))}.</li>
          <li><strong>{tr('Mineurs')}</strong>{tr(' : l’abonnement est réservé aux personnes majeures ou à celles qui ont l’accord de leur représentant légal. Avant 15 ans, il n’est possible que si le parent l’a autorisé dans son accord.')}</li>
          <li><strong>{tr('Réclamation et médiation')}</strong>{tr(' : écris d’abord à ')}{tr(show(SELLER.email))}{tr('. Si le problème n’est pas réglé, tu peux faire appel gratuitement au médiateur de la consommation : ')}{tr(show(SELLER.mediator))}.</li>
          <li><strong>{tr('Évolution des prix')}</strong>{tr(' : tout changement de prix t’est annoncé à l’avance, et tu peux alors résilier avant qu’il s’applique.')}</li>
        </ul>
      </LegalSection>

      <LegalSection title={tr('7. Disponibilité')}>
        <p>{tr('Maelio est fourni « en l’état ». Le service peut être interrompu pour maintenance ou en cas d’incident, et des fonctionnalités peuvent évoluer. Pense à conserver une copie des documents importants : le bouton « Télécharger mes données » dans Paramètres te permet d’en récupérer une.')}</p>
      </LegalSection>

      <LegalSection title={tr('8. Responsabilité')}>
        <p>{tr('L’éditeur répond des dommages dans les limites prévues par la loi. Il ne peut être tenu responsable des erreurs des contenus générés par l’IA ni de l’utilisation que tu en fais, notamment pour tes devoirs et tes examens.')}</p>
      </LegalSection>

      <LegalSection title={tr('9. Modification des conditions')}>
        <p>{tr('Ces conditions peuvent être modifiées, par exemple avec l’arrivée d’un abonnement. La date de dernière mise à jour figure en haut de la page ; en cas de changement important, tu en seras informé dans l’application.')}</p>
      </LegalSection>

      <LegalSection title={tr('10. Contact et droit applicable')}>
        <p>{tr('Pour toute question : ')}{tr(show(PUBLISHER.email))}{tr('. Les présentes conditions sont soumises au droit français. En cas de litige, les tribunaux français sont compétents, sous réserve des règles protégeant les consommateurs.')}</p>
      </LegalSection>
    </LegalPage>
  );
}
