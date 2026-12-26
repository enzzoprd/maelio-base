import { createFileRoute } from '@tanstack/react-router';
import { LegalPage, LegalSection, listClass } from '@/components/maelio/legal-layout';
import { LEGAL_UPDATED, PUBLISHER, show } from '@/lib/legal';
import { canonical } from '@/lib/site';

export const Route = createFileRoute('/confidentialite')({
  head: () => ({ meta: [{ title: 'Politique de confidentialité — Maelio' }, { name: 'description', content: 'Comment Maelio traite tes données personnelles et comment exercer tes droits.' }], links: canonical('/confidentialite') }),
  component: Confidentialite,
});

function Confidentialite() {
  return (
    <LegalPage title="Politique de confidentialité" updated={LEGAL_UPDATED}>
      <p>Cette page explique quelles données Maelio collecte, pourquoi, avec qui elles sont partagées et comment exercer tes droits (règlement européen RGPD et loi Informatique et Libertés).</p>

      <LegalSection title="1. Qui est responsable de tes données ?">
        <p>Le responsable du traitement est l’éditeur de Maelio : {show(PUBLISHER.name)} ({show(PUBLISHER.status)}), {show(PUBLISHER.address)}. Contact : {show(PUBLISHER.email)}.</p>
      </LegalSection>

      <LegalSection title="2. Quelles données collectons-nous ?">
        <ul className={listClass}>
          <li><strong>Ton compte</strong> : adresse e-mail, prénom, mot de passe (stocké sous forme chiffrée, jamais lisible) ou identifiant Google si tu te connectes avec Google, et photo de profil si tu en ajoutes une.</li>
          <li><strong>Ton âge</strong> : le mois et l’année de ta naissance (pas le jour).</li>
          <li><strong>L’accord de ton parent</strong> (avant 15 ans) : son adresse e-mail, sa réponse, ses choix (assistant IA, abonnement) et la date de sa réponse.</li>
          <li><strong>Tes contenus</strong> : matières, notes, mémos, devoirs et fichiers que tu importes.</li>
          <li><strong>Ton usage de l’IA</strong> : tes questions, les réponses de l’assistant, les résumés, quiz et cartes générés, les images ou PDF que tu envoies, et le nombre de crédits utilisés chaque jour.</li>
          <li><strong>Ton abonnement</strong> (si tu passes à Premium) : statut, date de fin de période et identifiants client chez Stripe. Les données de carte bancaire sont saisies sur la page sécurisée de Stripe et ne sont jamais vues ni stockées par Maelio.</li>
          <li><strong>Données techniques</strong> : journaux de connexion de l’hébergeur (adresse IP, date, appareil), nécessaires au fonctionnement et à la sécurité.</li>
        </ul>
        <p>Nous ne demandons aucune donnée sensible. Évite d’écrire ou d’envoyer des informations personnelles sur d’autres personnes dans tes notes ou tes questions.</p>
      </LegalSection>

      <LegalSection title="3. Pourquoi et sur quelle base légale ?">
        <ul className={listClass}>
          <li>Créer ton compte, fournir le service (matières, notes, IA, révisions) et gérer ton abonnement : <em>exécution du contrat</em>.</li>
          <li>Limiter l’usage quotidien de l’IA (crédits), sécuriser le service et prévenir les abus : <em>intérêt légitime</em>.</li>
          <li>Vérifier ton âge et demander l’accord d’un parent avant 15 ans : <em>obligation légale</em>.</li>
          <li>Répondre à tes demandes et respecter nos obligations légales : <em>obligation légale</em> et <em>intérêt légitime</em>.</li>
        </ul>
        <p>Maelio ne vend pas tes données, ne les utilise pas à des fins publicitaires et ne prend aucune décision automatisée ayant un effet juridique sur toi.</p>
      </LegalSection>

      <LegalSection title="4. Intelligence artificielle">
        <p>Quand tu utilises l’assistant, le scanner ou les révisions, le texte, les images ou les PDF concernés sont envoyés à Cloudflare (service Workers AI, modèle Gemma) pour générer le résultat. Maelio ne conserve pas les images et PDF que tu envoies à l’IA : seul le nom du fichier peut apparaître dans l’historique d’une conversation. Les conversations et les résultats générés sont enregistrés dans ton compte pour que tu puisses les retrouver, jusqu’à ce que tu les supprimes.</p>
        <p>D’après sa documentation, Cloudflare n’utilise pas ces contenus pour entraîner des modèles d’IA et ne les traite que le temps nécessaire pour répondre. Détails sur developers.cloudflare.com/workers-ai/platform/data-usage.</p>
      </LegalSection>

      <LegalSection title="5. Avec qui sont partagées tes données ?">
        <ul className={listClass}>
          <li><strong>Supabase</strong> : comptes, base de données et fichiers (serveurs en France).</li>
          <li><strong>Netlify</strong> : hébergement du site et exécution des fonctions serveur (États-Unis).</li>
          <li><strong>Cloudflare</strong> : fonctions d’IA (entreprise américaine, traitement possible hors de l’Union européenne).</li>
          <li><strong>Brevo</strong> : envoi des e-mails, dont la demande d’accord au parent (entreprise française).</li>
          <li><strong>Google</strong> : connexion avec Google, uniquement si tu la choisis (États-Unis).</li>
          <li><strong>Stripe</strong> : paiement de l’abonnement Premium, uniquement si tu y souscris.</li>
        </ul>
        <p>Ces prestataires agissent comme sous-traitants. Lorsque des données sont transférées hors de l’Union européenne, elles le sont avec des garanties prévues par le RGPD (clauses contractuelles types ou cadre de protection des données UE–États-Unis, selon le prestataire).</p>
      </LegalSection>

      <LegalSection title="6. Combien de temps sont-elles conservées ?">
        <p>Une inscription qui attend l’accord d’un parent est effacée après 7 jours sans réponse. Tes données sont conservées tant que ton compte existe. Quand tu supprimes ton compte (Paramètres, « Supprimer mon compte »), tes données (profil, abonnement, matières, notes, mémos, devoirs, fichiers, conversations et résultats d’IA) sont supprimées. Les journaux techniques de l’hébergeur sont conservés pour une durée limitée, fixée par celui-ci.</p>
      </LegalSection>

      <LegalSection title="7. Tes droits">
        <p>Tu disposes d’un droit d’accès, de rectification, d’effacement, de limitation, d’opposition et de portabilité sur tes données.</p>
        <ul className={listClass}>
          <li><strong>Accès et portabilité</strong> : le bouton « Télécharger mes données » dans Paramètres t’envoie un fichier contenant tes données (les fichiers importés eux-mêmes restent téléchargeables depuis chaque matière).</li>
          <li><strong>Rectification</strong> : modifie ton prénom, tes notes et tes contenus directement dans l’application.</li>
          <li><strong>Effacement</strong> : « Supprimer mon compte » dans Paramètres.</li>
          <li><strong>Autres demandes</strong> : écris à {show(PUBLISHER.email)}.</li>
        </ul>
        <p>Si tu estimes que tes droits ne sont pas respectés, tu peux déposer une réclamation auprès de la CNIL (cnil.fr).</p>
      </LegalSection>

      <LegalSection title="8. Mineurs">
        <p>Maelio s’adresse aux élèves et aux étudiants, à partir de 11 ans. Avant 15 ans, tu ne peux utiliser Maelio qu’avec l’accord d’un parent ou de ton représentant légal.</p>
        <p>Nous lui envoyons un e-mail avec un lien personnel, valable 7 jours. Tant qu’il n’a pas accepté, ton compte reste bloqué. Il choisit séparément s’il autorise l’assistant IA et l’abonnement Premium. Avec ce même lien, il peut ensuite changer ses choix ou retirer son accord, ce qui supprime le compte et ses données.</p>
      </LegalSection>

      <LegalSection title="9. Cookies et stockage local">
        <p>Maelio utilise uniquement le stockage strictement nécessaire à son fonctionnement (maintien de ta session de connexion, préférences d’affichage, installation de l’application). Il n’y a ni publicité ni outil de mesure d’audience à ce jour : aucun bandeau de consentement n’est donc nécessaire. Si cela change, ton accord te sera demandé avant tout dépôt de traceur non essentiel.</p>
        <p>Les polices d’écriture sont hébergées par Maelio : aucune donnée n’est transmise à un tiers pour les afficher.</p>
      </LegalSection>

      <LegalSection title="10. Sécurité">
        <p>Tes données sont protégées par des règles d’accès qui réservent chaque contenu à son propriétaire, par un chiffrement des échanges (HTTPS) et par un stockage privé des fichiers. Aucun système n’est infaillible : choisis un mot de passe solide et unique.</p>
      </LegalSection>

      <LegalSection title="11. Modifications">
        <p>Cette politique peut évoluer, par exemple avec l’arrivée d’un abonnement. La date de dernière mise à jour figure en haut de la page.</p>
      </LegalSection>
    </LegalPage>
  );
}
