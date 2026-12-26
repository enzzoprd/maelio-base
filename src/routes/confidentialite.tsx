import { tr } from '@/lib/i18n';
import { createFileRoute } from '@tanstack/react-router';
import { LegalPage, LegalSection, listClass } from '@/components/maelio/legal-layout';
import { LEGAL_UPDATED, PUBLISHER, show } from '@/lib/legal';
import { canonical } from '@/lib/site';

export const Route = createFileRoute('/confidentialite')({
  head: () => ({ meta: [{ title: tr('Politique de confidentialité — Maelio') }, { name: 'description', content: tr('Comment Maelio traite tes données personnelles et comment exercer tes droits.') }], links: canonical('/confidentialite') }),
  component: Confidentialite,
});

function Confidentialite() {
  return (
    <LegalPage title={tr('Politique de confidentialité')} updated={LEGAL_UPDATED}>
      <p>{tr('Cette page explique quelles données Maelio collecte, pourquoi, avec qui elles sont partagées et comment exercer tes droits (règlement européen RGPD et loi Informatique et Libertés).')}</p>

      <LegalSection title={tr('1. Qui est responsable de tes données ?')}>
        <p>{tr('Le responsable du traitement est l’éditeur de Maelio : ')}{tr(show(PUBLISHER.name))} ({tr(show(PUBLISHER.status))}), {tr(show(PUBLISHER.address))}{tr('. Contact : ')}{tr(show(PUBLISHER.email))}.</p>
      </LegalSection>

      <LegalSection title={tr('2. Quelles données collectons-nous ?')}>
        <ul className={listClass}>
          <li><strong>{tr('Ton compte')}</strong>{tr(' : adresse e-mail, prénom, mot de passe (stocké sous forme chiffrée, jamais lisible) ou identifiant Google si tu te connectes avec Google, et photo de profil si tu en ajoutes une.')}</li>
          <li><strong>{tr('Ton âge')}</strong>{tr(' : le mois et l’année de ta naissance (pas le jour).')}</li>
          <li><strong>{tr('L’accord de ton parent')}</strong>{tr(' (avant 15 ans) : son adresse e-mail, sa réponse, ses choix (assistant IA, abonnement) et la date de sa réponse.')}</li>
          <li><strong>{tr('Tes contenus')}</strong>{tr(' : matières, notes, mémos, devoirs et fichiers que tu importes.')}</li>
          <li><strong>{tr('Ton usage de l’IA')}</strong>{tr(' : tes questions, les réponses de l’assistant, les résumés, quiz et cartes générés, les images ou PDF que tu envoies, et le nombre de crédits utilisés chaque jour.')}</li>
          <li><strong>{tr('Ton abonnement')}</strong>{tr(' (si tu passes à Premium) : statut, date de fin de période et identifiants client chez Stripe. Les données de carte bancaire sont saisies sur la page sécurisée de Stripe et ne sont jamais vues ni stockées par Maelio.')}</li>
          <li><strong>{tr('Données techniques')}</strong>{tr(' : journaux de connexion de l’hébergeur (adresse IP, date, appareil), nécessaires au fonctionnement et à la sécurité.')}</li>
        </ul>
        <p>{tr('Nous ne demandons aucune donnée sensible. Évite d’écrire ou d’envoyer des informations personnelles sur d’autres personnes dans tes notes ou tes questions.')}</p>
      </LegalSection>

      <LegalSection title={tr('3. Pourquoi et sur quelle base légale ?')}>
        <ul className={listClass}>
          <li>{tr('Créer ton compte, fournir le service (matières, notes, IA, révisions) et gérer ton abonnement : ')}<em>{tr('exécution du contrat')}</em>.</li>
          <li>{tr('Limiter l’usage quotidien de l’IA (crédits), sécuriser le service et prévenir les abus : ')}<em>{tr('intérêt légitime')}</em>.</li>
          <li>{tr('Vérifier ton âge et demander l’accord d’un parent avant 15 ans : ')}<em>{tr('obligation légale')}</em>.</li>
          <li>{tr('Répondre à tes demandes et respecter nos obligations légales : ')}<em>{tr('obligation légale')}</em>{tr(' et ')}<em>{tr('intérêt légitime')}</em>.</li>
        </ul>
        <p>{tr('Maelio ne vend pas tes données, ne les utilise pas à des fins publicitaires et ne prend aucune décision automatisée ayant un effet juridique sur toi.')}</p>
      </LegalSection>

      <LegalSection title={tr('4. Intelligence artificielle')}>
        <p>{tr('Quand tu utilises l’assistant, le scanner ou les révisions, le texte, les images ou les PDF concernés sont envoyés à Cloudflare (service Workers AI, modèle Gemma) pour générer le résultat. Maelio ne conserve pas les images et PDF que tu envoies à l’IA : seul le nom du fichier peut apparaître dans l’historique d’une conversation. Les conversations et les résultats générés sont enregistrés dans ton compte pour que tu puisses les retrouver, jusqu’à ce que tu les supprimes.')}</p>
        <p>{tr('D’après sa documentation, Cloudflare n’utilise pas ces contenus pour entraîner des modèles d’IA et ne les traite que le temps nécessaire pour répondre. Détails sur developers.cloudflare.com/workers-ai/platform/data-usage.')}</p>
      </LegalSection>

      <LegalSection title={tr('5. Avec qui sont partagées tes données ?')}>
        <ul className={listClass}>
          <li><strong>{tr('Supabase')}</strong>{tr(' : comptes, base de données et fichiers (serveurs en France).')}</li>
          <li><strong>{tr('Netlify')}</strong>{tr(' : hébergement du site et exécution des fonctions serveur (États-Unis).')}</li>
          <li><strong>{tr('Cloudflare')}</strong>{tr(' : fonctions d’IA (entreprise américaine, traitement possible hors de l’Union européenne).')}</li>
          <li><strong>{tr('Brevo')}</strong>{tr(' : envoi des e-mails, dont la demande d’accord au parent (entreprise française).')}</li>
          <li><strong>{tr('Google')}</strong>{tr(' : connexion avec Google, uniquement si tu la choisis (États-Unis).')}</li>
          <li><strong>{tr('Stripe')}</strong>{tr(' : paiement de l’abonnement Premium, uniquement si tu y souscris.')}</li>
        </ul>
        <p>{tr('Ces prestataires agissent comme sous-traitants. Lorsque des données sont transférées hors de l’Union européenne, elles le sont avec des garanties prévues par le RGPD (clauses contractuelles types ou cadre de protection des données UE–États-Unis, selon le prestataire).')}</p>
      </LegalSection>

      <LegalSection title={tr('6. Combien de temps sont-elles conservées ?')}>
        <p>{tr('Une inscription qui attend l’accord d’un parent est effacée après 7 jours sans réponse. Tes données sont conservées tant que ton compte existe. Quand tu supprimes ton compte (Paramètres, « Supprimer mon compte »), tes données (profil, abonnement, matières, notes, mémos, devoirs, fichiers, conversations et résultats d’IA) sont supprimées. Les journaux techniques de l’hébergeur sont conservés pour une durée limitée, fixée par celui-ci.')}</p>
      </LegalSection>

      <LegalSection title={tr('7. Tes droits')}>
        <p>{tr('Tu disposes d’un droit d’accès, de rectification, d’effacement, de limitation, d’opposition et de portabilité sur tes données.')}</p>
        <ul className={listClass}>
          <li><strong>{tr('Accès et portabilité')}</strong>{tr(' : le bouton « Télécharger mes données » dans Paramètres t’envoie un fichier contenant tes données (les fichiers importés eux-mêmes restent téléchargeables depuis chaque matière).')}</li>
          <li><strong>{tr('Rectification')}</strong>{tr(' : modifie ton prénom, tes notes et tes contenus directement dans l’application.')}</li>
          <li><strong>{tr('Effacement')}</strong>{tr(' : « Supprimer mon compte » dans Paramètres.')}</li>
          <li><strong>{tr('Autres demandes')}</strong>{tr(' : écris à ')}{tr(show(PUBLISHER.email))}.</li>
        </ul>
        <p>{tr('Si tu estimes que tes droits ne sont pas respectés, tu peux déposer une réclamation auprès de la CNIL (cnil.fr).')}</p>
      </LegalSection>

      <LegalSection title="8. Mineurs">
        <p>{tr('Maelio s’adresse aux élèves et aux étudiants, à partir de 11 ans. Avant 15 ans, tu ne peux utiliser Maelio qu’avec l’accord d’un parent ou de ton représentant légal.')}</p>
        <p>{tr('Nous lui envoyons un e-mail avec un lien personnel, valable 7 jours. Tant qu’il n’a pas accepté, ton compte reste bloqué. Il choisit séparément s’il autorise l’assistant IA et l’abonnement Premium. Avec ce même lien, il peut ensuite changer ses choix ou retirer son accord, ce qui supprime le compte et ses données.')}</p>
      </LegalSection>

      <LegalSection title={tr('9. Cookies et stockage local')}>
        <p>{tr('Maelio utilise uniquement le stockage strictement nécessaire à son fonctionnement (maintien de ta session de connexion, préférences d’affichage, installation de l’application). Il n’y a ni publicité ni outil de mesure d’audience à ce jour : aucun bandeau de consentement n’est donc nécessaire. Si cela change, ton accord te sera demandé avant tout dépôt de traceur non essentiel.')}</p>
        <p>{tr('Les polices d’écriture sont hébergées par Maelio : aucune donnée n’est transmise à un tiers pour les afficher.')}</p>
      </LegalSection>

      <LegalSection title={tr('10. Sécurité')}>
        <p>{tr('Tes données sont protégées par des règles d’accès qui réservent chaque contenu à son propriétaire, par un chiffrement des échanges (HTTPS) et par un stockage privé des fichiers. Aucun système n’est infaillible : choisis un mot de passe solide et unique.')}</p>
      </LegalSection>

      <LegalSection title="11. Modifications">
        <p>{tr('Cette politique peut évoluer, par exemple avec l’arrivée d’un abonnement. La date de dernière mise à jour figure en haut de la page.')}</p>
      </LegalSection>
    </LegalPage>
  );
}
