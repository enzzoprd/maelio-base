import { createFileRoute } from '@tanstack/react-router';
import { LegalPage, LegalSection, listClass } from '@/components/maelio/legal-layout';
import { LEGAL_UPDATED, PUBLISHER, SELLER, show } from '@/lib/legal';
import { canonical } from '@/lib/site';

export const Route = createFileRoute('/conditions')({
  head: () => ({ meta: [{ title: 'Conditions d’utilisation — Maelio' }, { name: 'description', content: 'Les règles d’utilisation de Maelio.' }], links: canonical('/conditions') }),
  component: Conditions,
});

function Conditions() {
  return (
    <LegalPage title="Conditions d’utilisation" updated={LEGAL_UPDATED}>
      <LegalSection title="1. Objet">
        <p>Maelio est un espace d’étude en ligne : organisation des cours (matières, notes, mémos, fichiers, devoirs) et outils d’aide à la révision (scanner, assistant IA, résumés, quiz, cartes de révision, formules et calculatrice). Ces conditions précisent les règles d’utilisation du service. En créant un compte, tu les acceptes.</p>
      </LegalSection>

      <LegalSection title="2. Compte">
        <ul className={listClass}>
          <li>Tu dois avoir au moins 11 ans. Avant 15 ans, ton compte n’est activé qu’après l’accord d’un parent, demandé par e-mail. Ton parent peut retirer son accord à tout moment, ce qui supprime le compte.</li>
          <li>Les informations que tu fournis doivent être exactes. Tu es responsable de la confidentialité de ton mot de passe.</li>
          <li>Tu peux supprimer ton compte à tout moment depuis Paramètres : tes données sont alors supprimées.</li>
        </ul>
      </LegalSection>

      <LegalSection title="3. Utilisation du service">
        <p>Tu t’engages à utiliser Maelio de façon loyale. Il est interdit notamment de :</p>
        <ul className={listClass}>
          <li>tenter d’accéder aux données d’autres utilisateurs, de contourner la sécurité ou les limites de crédits ;</li>
          <li>envoyer des contenus illicites, haineux, violents, ou portant atteinte aux droits d’autrui (par exemple des documents protégés que tu n’as pas le droit de partager) ;</li>
          <li>utiliser le service de manière automatisée ou excessive, ou pour perturber son fonctionnement ;</li>
          <li>utiliser l’IA pour tricher à un examen ou produire des contenus dangereux.</li>
        </ul>
        <p>L’éditeur peut suspendre un compte qui ne respecte pas ces règles.</p>
      </LegalSection>

      <LegalSection title="4. Tes contenus">
        <p>Tes notes, mémos, fichiers et questions restent les tiens. Tu autorises Maelio à les stocker et à les traiter uniquement pour te fournir le service, y compris en les transmettant à Cloudflare pour générer les réponses de l’IA, comme expliqué dans la <a className="text-primary underline" href="/confidentialite">politique de confidentialité</a>.</p>
      </LegalSection>

      <LegalSection title="5. Intelligence artificielle et crédits">
        <ul className={listClass}>
          <li>Les résultats de l’IA (réponses, résumés, quiz, cartes) peuvent être inexacts ou incomplets. Vérifie-les avec ton cours : ils ne remplacent ni un enseignant, ni un professionnel.</li>
          <li>L’usage de l’IA est limité par des crédits quotidiens, qui se renouvellent chaque jour. Ces limites peuvent évoluer.</li>
        </ul>
      </LegalSection>

      <LegalSection title="6. Abonnement Premium">
        <ul className={listClass}>
          <li><strong>Vendeur</strong> : l’abonnement est vendu par {show(SELLER.name)}, {show(SELLER.address)}. Immatriculation : {show(SELLER.registration)}. Contact : {show(SELLER.email)}, {show(SELLER.phone)}.</li>
          <li><strong>Offre</strong> : Maelio Premium est un abonnement mensuel à 4,99 € par mois (TVA : {show(SELLER.vat)}). Il porte à 10 le nombre de crédits quotidiens pour l’assistant et le scanner, et à 10 pour les Révisions. L’offre gratuite reste disponible.</li>
          <li><strong>Paiement</strong> : le paiement est réalisé sur la page sécurisée de Stripe. L’abonnement se renouvelle chaque mois jusqu’à sa résiliation. Maelio ne voit ni ne stocke ta carte bancaire.</li>
          <li><strong>Résiliation</strong> : tu peux résilier à tout moment depuis Paramètres, en quelques clics. Tu gardes Premium jusqu’à la fin de la période déjà payée, puis tu repasses à l’offre gratuite. Tu peux annuler la résiliation avant cette date.</li>
          <li><strong>Droit de rétractation</strong> : tu disposes de 14 jours à compter de la souscription pour te rétracter. Comme tu demandes l’accès immédiat au service, si tu te rétractes pendant ce délai, tu ne paies que la part du service déjà utilisée. Pour te rétracter, écris à {show(SELLER.email)}.</li>
          <li><strong>Mineurs</strong> : l’abonnement est réservé aux personnes majeures ou à celles qui ont l’accord de leur représentant légal. Avant 15 ans, il n’est possible que si le parent l’a autorisé dans son accord.</li>
          <li><strong>Réclamation et médiation</strong> : écris d’abord à {show(SELLER.email)}. Si le problème n’est pas réglé, tu peux faire appel gratuitement au médiateur de la consommation : {show(SELLER.mediator)}.</li>
          <li><strong>Évolution des prix</strong> : tout changement de prix t’est annoncé à l’avance, et tu peux alors résilier avant qu’il s’applique.</li>
        </ul>
      </LegalSection>

      <LegalSection title="7. Disponibilité">
        <p>Maelio est fourni « en l’état ». Le service peut être interrompu pour maintenance ou en cas d’incident, et des fonctionnalités peuvent évoluer. Pense à conserver une copie des documents importants : le bouton « Télécharger mes données » dans Paramètres te permet d’en récupérer une.</p>
      </LegalSection>

      <LegalSection title="8. Responsabilité">
        <p>L’éditeur répond des dommages dans les limites prévues par la loi. Il ne peut être tenu responsable des erreurs des contenus générés par l’IA ni de l’utilisation que tu en fais, notamment pour tes devoirs et tes examens.</p>
      </LegalSection>

      <LegalSection title="9. Modification des conditions">
        <p>Ces conditions peuvent être modifiées, par exemple avec l’arrivée d’un abonnement. La date de dernière mise à jour figure en haut de la page ; en cas de changement important, tu en seras informé dans l’application.</p>
      </LegalSection>

      <LegalSection title="10. Contact et droit applicable">
        <p>Pour toute question : {show(PUBLISHER.email)}. Les présentes conditions sont soumises au droit français. En cas de litige, les tribunaux français sont compétents, sous réserve des règles protégeant les consommateurs.</p>
      </LegalSection>
    </LegalPage>
  );
}
